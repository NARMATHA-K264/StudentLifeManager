
package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.service.PerformanceAnalyticsService;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/performance")
public class PerformanceAnalyticsController {

    private final PerformanceAnalyticsService analyticsService;

    public PerformanceAnalyticsController(
            PerformanceAnalyticsService analyticsService) {

        this.analyticsService = analyticsService;
    }

    @GetMapping("/{userId}")
    public Map<String, Object> getPerformance(
            @PathVariable int userId) {

        return analyticsService.generateAnalytics(userId);
    }
}

