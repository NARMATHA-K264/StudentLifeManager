package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.repository.UserRepository;
import com.student.studentlifemanager.service.StudentLifeScoreService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/student-life")
public class StudentLifeScoreController {

    private final StudentLifeScoreService scoreService;
    private final UserRepository userRepository;

    public StudentLifeScoreController(
            StudentLifeScoreService scoreService,
            UserRepository userRepository) {

        this.scoreService = scoreService;
        this.userRepository = userRepository;
    }

    @GetMapping("/{userId}/score")
    public ResponseEntity<?> getStudentLifeScore(
            @PathVariable int userId) {

        // Check whether user exists
        if (!userRepository.existsById(userId)) {
            return ResponseEntity
                    .status(404)
                    .body("User not found");
        }

        return ResponseEntity.ok(
                scoreService.calculateScore(userId)
        );
    }
}