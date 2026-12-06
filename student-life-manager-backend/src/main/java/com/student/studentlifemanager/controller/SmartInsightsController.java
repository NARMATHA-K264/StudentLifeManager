package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.service.SmartInsightsService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/smart-insights")
public class SmartInsightsController {

    private final SmartInsightsService insightsService;

    public SmartInsightsController(
            SmartInsightsService insightsService) {

        this.insightsService = insightsService;
    }

    @GetMapping("/{userId}")
    public List<String> getInsights(
            @PathVariable int userId) {

        return insightsService.generateInsights(userId);
    }
}