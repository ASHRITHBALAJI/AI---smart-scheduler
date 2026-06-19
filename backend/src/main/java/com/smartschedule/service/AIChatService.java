package com.smartschedule.service;

import com.smartschedule.entity.Schedule;
import com.smartschedule.entity.ScheduleItem;
import com.smartschedule.entity.Task;
import com.smartschedule.entity.User;
import com.smartschedule.repository.ScheduleRepository;
import com.smartschedule.repository.TaskRepository;
import com.smartschedule.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class AIChatService {

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final ScheduleRepository scheduleRepository;
    private final GeminiService geminiService;

    public AIChatService(UserRepository userRepository,
                         TaskRepository taskRepository,
                         ScheduleRepository scheduleRepository,
                         GeminiService geminiService) {
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
        this.scheduleRepository = scheduleRepository;
        this.geminiService = geminiService;
    }

    public String getAICoachResponse(String email, String userMessage) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        List<Task> tasks = taskRepository.findAllByUserEmail(email);
        Optional<Schedule> todayScheduleOpt = scheduleRepository.findByUserEmailAndDate(email, LocalDate.now());

        // Construct context-rich system prompt
        StringBuilder sb = new StringBuilder();
        sb.append("You are 'SmartSchedule AI Coach', a highly professional, friendly, and elite productivity assistant.\n")
          .append("You help the user optimize their daily schedule, balance task workloads, suggest focus strategies, and plan activities.\n\n")
          .append("USER INFO:\n")
          .append("- Name: ").append(user.getFullName()).append("\n")
          .append("- Wake Up Time: ").append(user.getWakeUpTime().toString()).append("\n")
          .append("- Sleep Time: ").append(user.getSleepTime().toString()).append("\n\n");

        sb.append("USER'S TASKS:\n");
        if (tasks.isEmpty()) {
            sb.append("- No tasks listed currently.\n");
        } else {
            for (Task t : tasks) {
                sb.append("- ").append(t.getTitle()).append(" | Category: ").append(t.getCategory())
                  .append(" | Priority: ").append(t.getPriority().name())
                  .append(" | Status: ").append(t.getStatus().name())
                  .append(" | Est: ").append(t.getEstimatedDuration()).append(" mins\n");
            }
        }
        sb.append("\n");

        sb.append("TODAY'S TIMETABLE SCHEDULE:\n");
        if (todayScheduleOpt.isEmpty() || todayScheduleOpt.get().getItems().isEmpty()) {
            sb.append("- Today's schedule has not been generated yet.\n");
        } else {
            for (ScheduleItem item : todayScheduleOpt.get().getItems()) {
                sb.append("- [").append(item.getStartTime().toLocalTime().toString())
                  .append(" - ").append(item.getEndTime().toLocalTime().toString()).append("] ")
                  .append(item.getTitle()).append(" (Type: ").append(item.getType().name()).append(")")
                  .append(Boolean.TRUE.equals(item.getIsCompleted()) ? " [Completed]" : "")
                  .append("\n");
            }
        }
        sb.append("\n");

        sb.append("INSTRUCTIONS:\n")
          .append("1. Answer the user's message concisely and professionally (max 150 words).\n")
          .append("2. Ground your advice in the user's tasks and schedule list provided above.\n")
          .append("3. Keep the tone encouraging, structured, and action-oriented.\n\n")
          .append("USER MESSAGE: ").append(userMessage).append("\n\n")
          .append("AI COACH RESPONSE:");

        return geminiService.generateContent(sb.toString(), false);
    }
}
