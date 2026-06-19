package com.smartschedule.controller;

import com.smartschedule.entity.AIRecommendation;
import com.smartschedule.entity.ProductivityReport;
import com.smartschedule.repository.AIRecommendationRepository;
import com.smartschedule.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final AIRecommendationRepository recommendationRepository;

    public AnalyticsController(AnalyticsService analyticsService,
                               AIRecommendationRepository recommendationRepository) {
        this.analyticsService = analyticsService;
        this.recommendationRepository = recommendationRepository;
    }

    @GetMapping("/today")
    public ResponseEntity<ProductivityReport> getTodayReport(Principal principal) {
        ProductivityReport report = analyticsService.getOrCreateTodayReport(principal.getName());
        report.setUser(null);
        return ResponseEntity.ok(report);
    }

    @GetMapping("/weekly")
    public ResponseEntity<List<ProductivityReport>> getWeeklyReports(Principal principal) {
        List<ProductivityReport> reports = analyticsService.getWeeklyReports(principal.getName());
        reports.forEach(r -> r.setUser(null));
        return ResponseEntity.ok(reports);
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<AIRecommendation>> getAIRecommendations(Principal principal) {
        List<AIRecommendation> recommendations = recommendationRepository
                .findAllByUserEmailOrderByCreatedAtDesc(principal.getName());
        recommendations.forEach(r -> r.setUser(null));
        return ResponseEntity.ok(recommendations);
    }
}
