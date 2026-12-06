package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.StudyPlan;
import com.student.studentlifemanager.repository.StudyPlanRepository;

import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/study-plans")
public class StudyPlanController {

    private final StudyPlanRepository studyPlanRepository;

    public StudyPlanController(
            StudyPlanRepository studyPlanRepository) {

        this.studyPlanRepository = studyPlanRepository;
    }

    // Add study plan
    @PostMapping
    public StudyPlan addStudyPlan(
            @RequestBody StudyPlan studyPlan) {

        return studyPlanRepository.save(studyPlan);
    }

    // Get all study plans
    @GetMapping
    public List<StudyPlan> getAllStudyPlans() {

        return studyPlanRepository.findAll();
    }

    // Get user's study plans
    @GetMapping("/user/{userId}")
    public List<StudyPlan> getUserStudyPlans(
            @PathVariable int userId) {

        return studyPlanRepository.findByUserId(userId);
    }

    // Get today's study plans
    @GetMapping("/user/{userId}/today")
    public List<StudyPlan> getTodayStudyPlans(
            @PathVariable int userId) {

        return studyPlanRepository.findByUserIdAndStudyDate(
                userId,
                LocalDate.now()
        );
    }

    // Get study plans by status
    @GetMapping("/user/{userId}/status/{status}")
    public List<StudyPlan> getByStatus(
            @PathVariable int userId,
            @PathVariable String status) {

        return studyPlanRepository.findByUserIdAndStatus(
                userId,
                status
        );
    }

    // Update study plan
    @PutMapping("/{id}")
    public StudyPlan updateStudyPlan(
            @PathVariable int id,
            @RequestBody StudyPlan updatedPlan) {

        StudyPlan plan =
                studyPlanRepository.findById(id).orElse(null);

        if (plan == null) {
            return null;
        }

        plan.setSubject(updatedPlan.getSubject());
        plan.setTopic(updatedPlan.getTopic());
        plan.setStudyDate(updatedPlan.getStudyDate());
        plan.setStartTime(updatedPlan.getStartTime());
        plan.setEndTime(updatedPlan.getEndTime());
        plan.setPriority(updatedPlan.getPriority());
        plan.setStatus(updatedPlan.getStatus());

        return studyPlanRepository.save(plan);
    }

    // Delete study plan
    @DeleteMapping("/{id}")
    public String deleteStudyPlan(
            @PathVariable int id) {

        if (!studyPlanRepository.existsById(id)) {
            return "Study plan not found";
        }

        studyPlanRepository.deleteById(id);

        return "Study plan deleted successfully";
    }
}