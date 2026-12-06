
package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.Attendance;
import com.student.studentlifemanager.entity.Task;
import com.student.studentlifemanager.entity.Expense;

import com.student.studentlifemanager.repository.AttendanceRepository;
import com.student.studentlifemanager.repository.TaskRepository;
import com.student.studentlifemanager.repository.ExpenseRepository;
import com.student.studentlifemanager.repository.UserRepository;

import com.student.studentlifemanager.service.StudentLifeScoreService;
import com.student.studentlifemanager.service.SmartInsightsService;
import com.student.studentlifemanager.service.RecommendationService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/dashboard")
@CrossOrigin(origins = {
        "http://127.0.0.1:5500",
        "http://localhost:5500"
})
public class DashboardController {

    private final AttendanceRepository attendanceRepository;
    private final TaskRepository taskRepository;
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    private final StudentLifeScoreService scoreService;
    private final SmartInsightsService insightsService;
    private final RecommendationService recommendationService;

    public DashboardController(
            AttendanceRepository attendanceRepository,
            TaskRepository taskRepository,
            ExpenseRepository expenseRepository,
            UserRepository userRepository,
            StudentLifeScoreService scoreService,
            SmartInsightsService insightsService,
            RecommendationService recommendationService) {

        this.attendanceRepository = attendanceRepository;
        this.taskRepository = taskRepository;
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;

        this.scoreService = scoreService;
        this.insightsService = insightsService;
        this.recommendationService = recommendationService;
    }

    @GetMapping("/{userId}")
    public ResponseEntity<?> getDashboard(
            @PathVariable int userId) {

        // Check whether user exists
        if (!userRepository.existsById(userId)) {
            return ResponseEntity
                    .status(404)
                    .body("User not found");
        }

        Map<String, Object> dashboard = new HashMap<>();

        // ATTENDANCE
        List<Attendance> attendance =
                attendanceRepository.findByUserId(userId);

        // TASKS
        List<Task> tasks =
                taskRepository.findByUserId(userId);

        int completedTasks = 0;

        for (Task task : tasks) {

            if ("COMPLETED".equalsIgnoreCase(
                    task.getStatus())) {

                completedTasks++;
            }
        }

        int pendingTasks =
                tasks.size() - completedTasks;

        // EXPENSES
        List<Expense> expenses =
                expenseRepository.findByUserId(userId);

        double totalExpense = 0;

        for (Expense expense : expenses) {
            totalExpense += expense.getAmount();
        }

        // BASIC DASHBOARD DATA
        dashboard.put("userId", userId);
        dashboard.put("totalTasks", tasks.size());
        dashboard.put("completedTasks", completedTasks);
        dashboard.put("pendingTasks", pendingTasks);
        dashboard.put("attendanceRecords", attendance.size());
        dashboard.put("totalExpenses", totalExpense);

        // STUDENT LIFE SCORE
        dashboard.put(
                "studentLifeScore",
                scoreService.calculateScore(userId)
        );

        // SMART INSIGHTS
        dashboard.put(
                "smartInsights",
                insightsService.generateInsights(userId)
        );

        // RECOMMENDATIONS
        dashboard.put(
                "recommendations",
                recommendationService
                        .generateRecommendations(userId)
        );

        return ResponseEntity.ok(dashboard);
    }
}