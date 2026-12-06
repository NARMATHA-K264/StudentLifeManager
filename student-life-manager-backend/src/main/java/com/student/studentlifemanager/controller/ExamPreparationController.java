package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.service.ExamPreparationService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/exam-preparation")
public class ExamPreparationController {

    private final ExamPreparationService preparationService;

    public ExamPreparationController(
            ExamPreparationService preparationService) {

        this.preparationService = preparationService;
    }

    @GetMapping("/{userId}")
    public List<String> getPreparationAdvice(
            @PathVariable int userId) {

        return preparationService.getPreparationAdvice(userId);
    }
}