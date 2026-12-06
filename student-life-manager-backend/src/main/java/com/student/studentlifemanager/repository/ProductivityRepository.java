package com.student.studentlifemanager.repository;

import com.student.studentlifemanager.entity.Productivity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ProductivityRepository
        extends JpaRepository<Productivity, Integer> {

    List<Productivity> findByUserId(int userId);

    Optional<Productivity> findByUserIdAndActivityDate(
            int userId,
            LocalDate activityDate);
}