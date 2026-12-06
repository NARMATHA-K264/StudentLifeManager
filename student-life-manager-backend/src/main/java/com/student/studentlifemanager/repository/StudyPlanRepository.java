package com.student.studentlifemanager.repository;

import com.student.studentlifemanager.entity.StudyPlan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface StudyPlanRepository
        extends JpaRepository<StudyPlan, Integer> {

    List<StudyPlan> findByUserId(int userId);

    List<StudyPlan> findByUserIdAndStudyDate(
            int userId, LocalDate studyDate);

    List<StudyPlan> findByUserIdAndStatus(
            int userId, String status);
}