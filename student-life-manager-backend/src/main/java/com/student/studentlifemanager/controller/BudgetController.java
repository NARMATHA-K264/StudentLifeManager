package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.Budget;
import com.student.studentlifemanager.entity.Expense;
import com.student.studentlifemanager.repository.BudgetRepository;
import com.student.studentlifemanager.repository.ExpenseRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/budgets")
public class BudgetController {

    private final BudgetRepository budgetRepository;
    private final ExpenseRepository expenseRepository;

    public BudgetController(BudgetRepository budgetRepository,
                            ExpenseRepository expenseRepository) {
        this.budgetRepository = budgetRepository;
        this.expenseRepository = expenseRepository;
    }

    // Create or update budget
    @PostMapping
    public Budget saveBudget(@RequestBody Budget budget) {
        return budgetRepository.save(budget);
    }

    // Get user's budget
    @GetMapping("/user/{userId}")
    public Budget getBudget(@PathVariable int userId) {

        return budgetRepository.findByUserId(userId).orElse(null);
    }

    // Budget status
    @GetMapping("/user/{userId}/status")
    public String getBudgetStatus(@PathVariable int userId) {

        Budget budget =
                budgetRepository.findByUserId(userId).orElse(null);

        if (budget == null) {
            return "Budget not set";
        }

        List<Expense> expenses =
                expenseRepository.findByUserId(userId);

        double totalSpent = 0;

        for (Expense expense : expenses) {
            totalSpent += expense.getAmount();
        }

        double remaining =
                budget.getMonthlyBudget() - totalSpent;

        if (remaining < 0) {
            return String.format(
                    "🚨 Budget exceeded by ₹%.2f",
                    Math.abs(remaining)
            );
        }

        double usedPercentage =
                (totalSpent / budget.getMonthlyBudget()) * 100;

        if (usedPercentage >= 90) {
            return String.format(
                    "⚠️ WARNING: %.1f%% budget used. Remaining: ₹%.2f",
                    usedPercentage,
                    remaining
            );
        }

        if (usedPercentage >= 75) {
            return String.format(
                    "⚠️ CAUTION: %.1f%% budget used. Remaining: ₹%.2f",
                    usedPercentage,
                    remaining
            );
        }

        return String.format(
                "✅ Budget healthy. Used: %.1f%%, Remaining: ₹%.2f",
                usedPercentage,
                remaining
        );
    }
}