package com.student.studentlifemanager.repository;

import com.student.studentlifemanager.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BudgetRepository extends JpaRepository<Budget, Integer> {

    Optional<Budget> findByUserId(int userId);
}