package com.smartschedule.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartschedule.dto.GeminiScheduleItem;
import com.smartschedule.dto.GeminiScheduleResponse;
import com.smartschedule.entity.*;
import com.smartschedule.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;
    private final ScheduleItemRepository scheduleItemRepository;
    private final TaskRepository taskRepository;
    private final FixedCommitmentRepository fixedCommitmentRepository;
    private final UserRepository userRepository;
    private final GeminiService geminiService;
    private final AIRecommendationRepository aiRecommendationRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ScheduleService(ScheduleRepository scheduleRepository,
                           ScheduleItemRepository scheduleItemRepository,
                           TaskRepository taskRepository,
                           FixedCommitmentRepository fixedCommitmentRepository,
                           UserRepository userRepository,
                           GeminiService geminiService,
                           AIRecommendationRepository aiRecommendationRepository) {
        this.scheduleRepository = scheduleRepository;
        this.scheduleItemRepository = scheduleItemRepository;
        this.taskRepository = taskRepository;
        this.fixedCommitmentRepository = fixedCommitmentRepository;
        this.userRepository = userRepository;
        this.geminiService = geminiService;
        this.aiRecommendationRepository = aiRecommendationRepository;
    }

    public Optional<Schedule> getScheduleByDate(String email, LocalDate date) {
        return scheduleRepository.findByUserEmailAndDate(email, date);
    }

    @Transactional
    public Schedule generateSchedule(String email, LocalDate date) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // Get fixed commitments for the day
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(LocalTime.MAX);
        List<FixedCommitment> commitments = fixedCommitmentRepository
                .findAllByUserEmailAndStartTimeBetween(email, startOfDay, endOfDay);

        // Get active tasks (TODO or IN_PROGRESS)
        List<Task> tasks = taskRepository.findAllByUserEmailAndStatus(email, TaskStatus.TODO);
        List<Task> inProgressTasks = taskRepository.findAllByUserEmailAndStatus(email, TaskStatus.IN_PROGRESS);
        List<Task> pendingTasks = new ArrayList<>();
        pendingTasks.addAll(tasks);
        pendingTasks.addAll(inProgressTasks);

        // Build prompt for Gemini
        String prompt = buildSchedulingPrompt(user, date, commitments, pendingTasks);

        // Call Gemini
        String aiResponseJson = geminiService.generateContent(prompt, true);

        // Parse and persist schedule
        try {
            GeminiScheduleResponse scheduleResponse = objectMapper.readValue(aiResponseJson, GeminiScheduleResponse.class);

            // Check if schedule already exists for this date and delete/clean up
            Optional<Schedule> existingScheduleOpt = scheduleRepository.findByUserEmailAndDate(email, date);
            Schedule schedule;
            if (existingScheduleOpt.isPresent()) {
                schedule = existingScheduleOpt.get();
                schedule.getItems().clear();
                scheduleRepository.saveAndFlush(schedule);
            } else {
                schedule = Schedule.builder()
                        .user(user)
                        .date(date)
                        .isPublished(true)
                        .items(new ArrayList<>())
                        .build();
                schedule = scheduleRepository.save(schedule);
            }

            List<ScheduleItem> items = new ArrayList<>();
            for (GeminiScheduleItem itemDto : scheduleResponse.getItems()) {
                Task task = null;
                if (itemDto.getTaskId() != null) {
                    task = taskRepository.findByIdAndUserEmail(itemDto.getTaskId(), email).orElse(null);
                }

                ScheduleItem item = ScheduleItem.builder()
                        .schedule(schedule)
                        .task(task)
                        .title(itemDto.getTitle())
                        .description(itemDto.getDescription())
                        .startTime(LocalDateTime.parse(itemDto.getStartTime()))
                        .endTime(LocalDateTime.parse(itemDto.getEndTime()))
                        .type(itemDto.getType())
                        .priority(itemDto.getPriority())
                        .isCompleted(false)
                        .build();

                items.add(item);
            }

            schedule.getItems().addAll(items);
            Schedule savedSchedule = scheduleRepository.save(schedule);

            // Store decision explanation as an AI Recommendation
            AIRecommendation recommendation = AIRecommendation.builder()
                    .user(user)
                    .context("Schedule generation for " + date)
                    .recommendationText(scheduleResponse.getDecisionExplanation())
                    .category(RecommendationCategory.GENERAL)
                    .build();
            aiRecommendationRepository.save(recommendation);

            return savedSchedule;

        } catch (Exception e) {
            throw new RuntimeException("Failed to generate and parse AI schedule: " + e.getMessage(), e);
        }
    }

    @Transactional
    public ScheduleItem toggleItemCompletion(String email, Long itemId) {
        ScheduleItem item = scheduleItemRepository.findByIdAndScheduleUserEmail(itemId, email)
                .orElseThrow(() -> new IllegalArgumentException("Schedule item not found or not owned by user"));

        item.setIsCompleted(!item.getIsCompleted());
        ScheduleItem savedItem = scheduleItemRepository.save(item);

        // If it's a TASK, sync task status
        if (savedItem.getTask() != null) {
            Task task = savedItem.getTask();
            if (savedItem.getIsCompleted()) {
                task.setStatus(TaskStatus.COMPLETED);
            } else {
                task.setStatus(TaskStatus.IN_PROGRESS);
            }
            taskRepository.save(task);
        }

        return savedItem;
    }

    @Transactional
    public Schedule smartReschedule(String email, LocalDate date, String currentISOString) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Schedule schedule = scheduleRepository.findByUserEmailAndDate(email, date)
                .orElseThrow(() -> new IllegalArgumentException("No schedule found for date " + date + " to reschedule."));

        LocalDateTime currentTime = LocalDateTime.parse(currentISOString);

        // Identify tasks that were scheduled before currentTime but are NOT completed
        List<ScheduleItem> itemsToReschedule = new ArrayList<>();
        List<ScheduleItem> unaffectedItems = new ArrayList<>();

        for (ScheduleItem item : schedule.getItems()) {
            if (item.getType() == ScheduleItemType.TASK && !item.getIsCompleted() && item.getEndTime().isBefore(currentTime)) {
                itemsToReschedule.add(item);
            } else {
                unaffectedItems.add(item);
            }
        }

        if (itemsToReschedule.isEmpty()) {
            // Nothing to reschedule
            return schedule;
        }

        // Get fixed commitments for the day that occur AFTER currentTime
        LocalDateTime endOfDay = date.atTime(LocalTime.MAX);
        List<FixedCommitment> commitments = fixedCommitmentRepository
                .findAllByUserEmailAndStartTimeBetween(email, currentTime, endOfDay);

        // Build rescheduling prompt
        String prompt = buildReschedulingPrompt(user, date, currentTime, commitments, itemsToReschedule, unaffectedItems);

        // Call Gemini
        String aiResponseJson = geminiService.generateContent(prompt, true);

        try {
            GeminiScheduleResponse scheduleResponse = objectMapper.readValue(aiResponseJson, GeminiScheduleResponse.class);

            // Rebuild the schedule list
            schedule.getItems().clear();
            scheduleRepository.saveAndFlush(schedule);

            List<ScheduleItem> newItems = new ArrayList<>();

            // 1. Re-add completed/future unaffected items (that start after currentTime)
            for (ScheduleItem oldItem : unaffectedItems) {
                // If it is in the future and NOT a rescheduled task, keep it. If it is already completed, keep it.
                // Reset parent link
                oldItem.setSchedule(schedule);
                newItems.add(oldItem);
            }

            // 2. Add rescheduled items generated by AI
            for (GeminiScheduleItem itemDto : scheduleResponse.getItems()) {
                Task task = null;
                if (itemDto.getTaskId() != null) {
                    task = taskRepository.findByIdAndUserEmail(itemDto.getTaskId(), email).orElse(null);
                }

                ScheduleItem item = ScheduleItem.builder()
                        .schedule(schedule)
                        .task(task)
                        .title(itemDto.getTitle())
                        .description(itemDto.getDescription())
                        .startTime(LocalDateTime.parse(itemDto.getStartTime()))
                        .endTime(LocalDateTime.parse(itemDto.getEndTime()))
                        .type(itemDto.getType())
                        .priority(itemDto.getPriority())
                        .isCompleted(false)
                        .build();

                newItems.add(item);
            }

            schedule.getItems().addAll(newItems);
            Schedule savedSchedule = scheduleRepository.save(schedule);

            // Store decision explanation
            AIRecommendation recommendation = AIRecommendation.builder()
                    .user(user)
                    .context("Smart Rescheduling for " + date + " at " + currentTime.toLocalTime())
                    .recommendationText(scheduleResponse.getDecisionExplanation())
                    .category(RecommendationCategory.PRODUCTIVITY)
                    .build();
            aiRecommendationRepository.save(recommendation);

            return savedSchedule;

        } catch (Exception e) {
            throw new RuntimeException("Failed to reschedule: " + e.getMessage(), e);
        }
    }

    private String buildSchedulingPrompt(User user, LocalDate date, List<FixedCommitment> commitments, List<Task> tasks) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are an expert AI Scheduler. Generate a conflict-free, highly optimized daily schedule for the user on date: ")
          .append(date.toString())
          .append(".\n\n");

        sb.append("USER PROFILE:\n")
          .append("- Wake Up Time: ").append(user.getWakeUpTime().toString()).append("\n")
          .append("- Sleep Time: ").append(user.getSleepTime().toString()).append("\n\n");

        sb.append("FIXED COMMITMENTS (These MUST be scheduled at their exact times; do not overlap any tasks here):\n");
        if (commitments.isEmpty()) {
            sb.append("- None\n");
        } else {
            for (FixedCommitment c : commitments) {
                sb.append("- ").append(c.getTitle())
                  .append(" [Start: ").append(c.getStartTime().toString())
                  .append(", End: ").append(c.getEndTime().toString()).append("]\n");
            }
        }
        sb.append("\n");

        sb.append("PENDING TASKS TO SCHEDULE (Select, prioritize, and fit as many as possible into the day):\n");
        if (tasks.isEmpty()) {
            sb.append("- None\n");
        } else {
            for (Task t : tasks) {
                sb.append("- [ID: ").append(t.getId()).append("] Title: ").append(t.getTitle())
                  .append(" | Priority: ").append(t.getPriority().name())
                  .append(" | Category: ").append(t.getCategory())
                  .append(" | Duration: ").append(t.getEstimatedDuration()).append(" mins")
                  .append(t.getDeadline() != null ? " | Deadline: " + t.getDeadline().toString() : "")
                  .append("\n");
            }
        }
        sb.append("\n");

        sb.append("SCHEDULING GUIDELINES:\n")
          .append("1. Arrange tasks logically between wake up and sleep times.\n")
          .append("2. High priority tasks must be scheduled first.\n")
          .append("3. Incorporate short break periods (5-15 minutes) after focus sessions (45-60 mins of task work) to maintain energy.\n")
          .append("4. Ensure start and end times do not overlap with other items or fixed commitments.\n")
          .append("5. Set type to 'TASK' for items corresponding to tasks, 'BREAK' for rest times, 'FIXED_COMMITMENT' for commitments, and 'BUFFER' for transition times.\n")
          .append("6. For each TASK item scheduled, map the correct 'taskId' value.\n\n");

        sb.append("OUTPUT FORMAT:\n")
          .append("You must return a JSON response containing:\n")
          .append("{\n")
          .append("  \"decisionExplanation\": \"Explain why you prioritized certain tasks and how you structured the breaks/buffers\",\n")
          .append("  \"items\": [\n")
          .append("    {\n")
          .append("      \"title\": \"Title of schedule item\",\n")
          .append("      \"description\": \"Description detailing what to do\",\n")
          .append("      \"startTime\": \"YYYY-MM-DDTHH:MM:SS\",\n")
          .append("      \"endTime\": \"YYYY-MM-DDTHH:MM:SS\",\n")
          .append("      \"type\": \"TASK | BREAK | FIXED_COMMITMENT | BUFFER\",\n")
          .append("      \"priority\": \"HIGH | MEDIUM | LOW | NONE\",\n")
          .append("      \"taskId\": 123 (Long or null if not representing a database task)\n")
          .append("    }\n")
          .append("  ]\n")
          .append("}\n");

        return sb.toString();
    }

    private String buildReschedulingPrompt(User user, LocalDate date, LocalDateTime currentTime, List<FixedCommitment> commitments, List<ScheduleItem> itemsToReschedule, List<ScheduleItem> unaffectedItems) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are an expert AI Scheduler. You need to perform a smart rescheduling starting from the current time: ")
          .append(currentTime.toString())
          .append(" for date: ").append(date.toString())
          .append(".\n\n");

        sb.append("USER PROFILE:\n")
          .append("- Wake Up Time: ").append(user.getWakeUpTime().toString()).append("\n")
          .append("- Sleep Time: ").append(user.getSleepTime().toString()).append("\n\n");

        sb.append("UNFINISHED TASKS THAT MUST BE RESCHEDULED (Shift them to open slots after the current time):\n");
        for (ScheduleItem item : itemsToReschedule) {
            sb.append("- [Task ID: ").append(item.getTask() != null ? item.getTask().getId() : "None").append("] Title: ").append(item.getTitle())
              .append(" | Priority: ").append(item.getPriority() != null ? item.getPriority().name() : "MEDIUM")
              .append("\n");
        }
        sb.append("\n");

        sb.append("FUTURE SCHEDULED ITEMS THAT WILL OCCUR AFTER CURRENT TIME (Keep these, but you can adjust their times slightly if needed to avoid conflicts):\n");
        List<ScheduleItem> futureItems = unaffectedItems.stream()
                .filter(item -> item.getStartTime().isAfter(currentTime))
                .toList();

        if (futureItems.isEmpty()) {
            sb.append("- None\n");
        } else {
            for (ScheduleItem item : futureItems) {
                sb.append("- ").append(item.getTitle()).append(" [Type: ").append(item.getType().name())
                  .append(", Start: ").append(item.getStartTime().toString())
                  .append(", End: ").append(item.getEndTime().toString())
                  .append(item.getTask() != null ? ", Task ID: " + item.getTask().getId() : "")
                  .append("]\n");
            }
        }
        sb.append("\n");

        sb.append("FIXED COMMITMENTS (Do not overlap with these under any circumstance):\n");
        if (commitments.isEmpty()) {
            sb.append("- None\n");
        } else {
            for (FixedCommitment c : commitments) {
                sb.append("- ").append(c.getTitle())
                  .append(" [Start: ").append(c.getStartTime().toString())
                  .append(", End: ").append(c.getEndTime().toString()).append("]\n");
            }
        }
        sb.append("\n");

        sb.append("SCHEDULING GUIDELINES:\n")
          .append("1. Arrange the unfinished tasks into available time slots between the current time (").append(currentTime.toString()).append(") and sleep time (").append(user.getSleepTime().toString()).append(").\n")
          .append("2. Avoid conflicts with the future scheduled items and fixed commitments.\n")
          .append("3. Return ONLY the new schedule items that represent the reschedule starting from the current time. Do not include already completed tasks in the items array (they are already preserved on the server).\n\n");

        sb.append("OUTPUT FORMAT:\n")
          .append("You must return a JSON response containing:\n")
          .append("{\n")
          .append("  \"decisionExplanation\": \"Explain why you rescheduled these items into these slots\",\n")
          .append("  \"items\": [\n")
          .append("    {\n")
          .append("      \"title\": \"Title of schedule item\",\n")
          .append("      \"description\": \"Description detailing what to do\",\n")
          .append("      \"startTime\": \"YYYY-MM-DDTHH:MM:SS\",\n")
          .append("      \"endTime\": \"YYYY-MM-DDTHH:MM:SS\",\n")
          .append("      \"type\": \"TASK | BREAK | FIXED_COMMITMENT | BUFFER\",\n")
          .append("      \"priority\": \"HIGH | MEDIUM | LOW | NONE\",\n")
          .append("      \"taskId\": 123 (Long or null if not representing a database task)\n")
          .append("    }\n")
          .append("  ]\n")
          .append("}\n");

        return sb.toString();
    }
}
