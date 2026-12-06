package com.student.studentlifemanager.repository;

import com.student.studentlifemanager.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Integer> {

    List<Expense> findByUserId(int userId);
}