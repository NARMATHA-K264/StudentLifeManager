package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.service.RecommendationService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(
            RecommendationService recommendationService) {

        this.recommendationService = recommendationService;
    }

    @GetMapping("/{userId}")
    public List<String> getRecommendations(
            @PathVariable int userId) {

        return recommendationService
                .generateRecommendations(userId);
    }
}