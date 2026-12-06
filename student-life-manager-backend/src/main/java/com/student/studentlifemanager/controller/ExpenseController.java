package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.Expense;
import com.student.studentlifemanager.repository.ExpenseRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/expenses")
public class ExpenseController {

    private final ExpenseRepository expenseRepository;

    public ExpenseController(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    // Add expense
    @PostMapping
    public Expense addExpense(@RequestBody Expense expense) {
        return expenseRepository.save(expense);
    }

    // Get all expenses
    @GetMapping
    public List<Expense> getAllExpenses() {
        return expenseRepository.findAll();
    }

    // Get user's expenses
    @GetMapping("/user/{userId}")
    public List<Expense> getUserExpenses(@PathVariable int userId) {
        return expenseRepository.findByUserId(userId);
    }

    // Calculate total spending
    @GetMapping("/user/{userId}/total")
    public String getTotalExpenses(@PathVariable int userId) {

        List<Expense> expenses =
                expenseRepository.findByUserId(userId);

        double total = 0;

        for (Expense expense : expenses) {
            total += expense.getAmount();
        }

        return String.format("Total spending: ₹%.2f", total);
    }

    // Delete expense
    @DeleteMapping("/{id}")
    public String deleteExpense(@PathVariable int id) {

        if (!expenseRepository.existsById(id)) {
            return "Expense not found";
        }

        expenseRepository.deleteById(id);

        return "Expense deleted successfully";
    }
}