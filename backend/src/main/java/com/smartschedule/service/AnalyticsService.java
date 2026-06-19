package com.smartschedule.service;

import com.smartschedule.entity.*;
import com.smartschedule.repository.ProductivityReportRepository;
import com.smartschedule.repository.ScheduleRepository;
import com.smartschedule.repository.TaskRepository;
import com.smartschedule.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class AnalyticsService {

    private final ProductivityReportRepository reportRepository;
    private final ScheduleRepository scheduleRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final GeminiService geminiService;

    public AnalyticsService(ProductivityReportRepository reportRepository,
                            ScheduleRepository scheduleRepository,
                            TaskRepository taskRepository,
                            UserRepository userRepository,
                            GeminiService geminiService) {
        this.reportRepository = reportRepository;
        this.scheduleRepository = scheduleRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.geminiService = geminiService;
    }

    @Transactional
    public ProductivityReport getOrCreateTodayReport(String email) {
        LocalDate today = LocalDate.now();
        Optional<ProductivityReport> existing = reportRepository.findByUserEmailAndDate(email, today);
        if (existing.isPresent()) {
            return existing.get();
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Optional<Schedule> scheduleOpt = scheduleRepository.findByUserEmailAndDate(email, today);
        int totalTasks = 0;
        int completedTasks = 0;
        int focusDuration = 0;

        if (scheduleOpt.isPresent()) {
            for (ScheduleItem item : scheduleOpt.get().getItems()) {
                if (item.getType() == ScheduleItemType.TASK) {
                    totalTasks++;
                    if (Boolean.TRUE.equals(item.getIsCompleted())) {
                        completedTasks++;
                        if (item.getTask() != null) {
                            focusDuration += item.getTask().getEstimatedDuration();
                        } else {
                            focusDuration += 45; // Default estimate
                        }
                    }
                }
            }
        }

        double completionRate = (totalTasks > 0) ? ((double) completedTasks / totalTasks) * 100.0 : 0.0;
        int productivityScore = (int) completionRate;

        // Fetch how many tasks are active
        int tasksCreated = taskRepository.findAllByUserEmail(email).size();

        // Generate AI Insight feedback
        String aiFeedback = "You haven't completed any tasks today. Try scheduling focus blocks to complete them!";
        if (totalTasks > 0) {
            try {
                String prompt = String.format(
                        "Analyze this user's productivity for today. Total tasks scheduled: %d, Completed: %d, Focus duration: %d minutes. " +
                        "Write a short, encouraging 2-sentence feedback with 1 actionable tip for tomorrow. Keep it under 50 words.",
                        totalTasks, completedTasks, focusDuration
                );
                aiFeedback = geminiService.generateContent(prompt, false);
            } catch (Exception e) {
                // Fallback if Gemini key is missing or failed
            }
        }

        ProductivityReport report = ProductivityReport.builder()
                .user(user)
                .date(today)
                .completionRate(completionRate)
                .focusDurationMinutes(focusDuration)
                .tasksCompleted(completedTasks)
                .tasksCreated(tasksCreated)
                .productivityScore(productivityScore)
                .aiFeedback(aiFeedback)
                .build();

        return reportRepository.save(report);
    }

    public List<ProductivityReport> getWeeklyReports(String email) {
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusDays(6);
        List<ProductivityReport> reports = reportRepository.findAllByUserEmailAndDateBetweenOrderByDateAsc(email, start, end);
        
        // If there aren't enough reports, return what we have (and user will see partial logs)
        return reports;
    }
}
