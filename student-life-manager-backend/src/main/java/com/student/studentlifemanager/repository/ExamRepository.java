package com.student.studentlifemanager.repository;

import com.student.studentlifemanager.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ExamRepository extends JpaRepository<Exam, Integer> {

    List<Exam> findByUserId(int userId);

    List<Exam> findByUserIdAndExamDate(
            int userId, LocalDate examDate);

    List<Exam> findByUserIdAndStatus(
            int userId, String status);
}