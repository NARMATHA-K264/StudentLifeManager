package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.Exam;
import com.student.studentlifemanager.repository.ExamRepository;

import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/exams")
public class ExamController {

    private final ExamRepository examRepository;

    public ExamController(ExamRepository examRepository) {
        this.examRepository = examRepository;
    }

    @PostMapping
    public Exam addExam(@RequestBody Exam exam) {
        return examRepository.save(exam);
    }

    @GetMapping
    public List<Exam> getAllExams() {
        return examRepository.findAll();
    }

    @GetMapping("/user/{userId}")
    public List<Exam> getUserExams(
            @PathVariable int userId) {

        return examRepository.findByUserId(userId);
    }

    @GetMapping("/user/{userId}/today")
    public List<Exam> getTodayExams(
            @PathVariable int userId) {

        return examRepository.findByUserIdAndExamDate(
                userId, LocalDate.now());
    }

    @GetMapping("/user/{userId}/status/{status}")
    public List<Exam> getExamsByStatus(
            @PathVariable int userId,
            @PathVariable String status) {

        return examRepository.findByUserIdAndStatus(
                userId, status);
    }

    @PutMapping("/{id}")
    public Exam updateExam(
            @PathVariable int id,
            @RequestBody Exam updatedExam) {

        Exam exam =
                examRepository.findById(id).orElse(null);

        if (exam == null) {
            return null;
        }

        exam.setSubject(updatedExam.getSubject());
        exam.setExamType(updatedExam.getExamType());
        exam.setExamDate(updatedExam.getExamDate());
        exam.setStartTime(updatedExam.getStartTime());
        exam.setRoom(updatedExam.getRoom());
        exam.setPriority(updatedExam.getPriority());
        exam.setStatus(updatedExam.getStatus());

        return examRepository.save(exam);
    }

    @DeleteMapping("/{id}")
    public String deleteExam(@PathVariable int id) {

        if (!examRepository.existsById(id)) {
            return "Exam not found";
        }

        examRepository.deleteById(id);

        return "Exam deleted successfully";
    }
}