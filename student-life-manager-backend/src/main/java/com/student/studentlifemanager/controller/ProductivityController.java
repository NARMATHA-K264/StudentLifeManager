package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.Productivity;
import com.student.studentlifemanager.service.ProductivityService;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/productivity")
public class ProductivityController {

    private final ProductivityService productivityService;

    public ProductivityController(
            ProductivityService productivityService) {
        this.productivityService = productivityService;
    }

    // Create or update today's productivity
    @PostMapping("/{userId}")
    public Productivity saveDailyProductivity(
            @PathVariable int userId,
            @RequestParam int completedTasks,
            @RequestParam int completedStudyPlans,
            @RequestParam boolean attendanceMarked) {

        return productivityService.saveDailyProductivity(
                userId,
                completedTasks,
                completedStudyPlans,
                attendanceMarked);
    }

    // Get all productivity records
    @GetMapping("/user/{userId}")
    public List<Productivity> getUserProductivity(
            @PathVariable int userId) {

        return productivityService.getUserProductivity(userId);
    }

    // Get today's productivity
    @GetMapping("/user/{userId}/today")
    public Productivity getTodayProductivity(
            @PathVariable int userId) {

        return productivityService.getTodayProductivity(userId);
    }

    // Get current streak
    @GetMapping("/user/{userId}/streak")
    public Map<String, Integer> getStreak(
            @PathVariable int userId) {

        return Map.of(
                "currentStreak",
                productivityService.calculateCurrentStreak(userId),

                "bestStreak",
                productivityService.calculateBestStreak(userId)
        );
    }

    // Get complete productivity summary
    @GetMapping("/user/{userId}/summary")
    public Map<String, Object> getProductivitySummary(
            @PathVariable int userId) {

        return productivityService.getProductivitySummary(userId);
    }
}