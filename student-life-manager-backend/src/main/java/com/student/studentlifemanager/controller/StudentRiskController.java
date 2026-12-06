package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.service.StudentRiskService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/student-risk")
public class StudentRiskController {

    private final StudentRiskService riskService;

    public StudentRiskController(
            StudentRiskService riskService) {

        this.riskService = riskService;
    }

    @GetMapping("/{userId}")
    public String getStudentRisk(
            @PathVariable int userId) {

        return riskService.calculateRisk(userId);
    }
}