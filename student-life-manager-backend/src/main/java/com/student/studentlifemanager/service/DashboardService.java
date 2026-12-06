
package com.student.studentlifemanager.service;

import com.student.studentlifemanager.entity.User;
import com.student.studentlifemanager.entity.Task;
import com.student.studentlifemanager.entity.Attendance;
import com.student.studentlifemanager.entity.Expense;
import com.student.studentlifemanager.entity.Productivity;

import com.student.studentlifemanager.repository.UserRepository;
import com.student.studentlifemanager.repository.TaskRepository;
import com.student.studentlifemanager.repository.AttendanceRepository;
import com.student.studentlifemanager.repository.ExpenseRepository;
import com.student.studentlifemanager.repository.ProductivityRepository;

import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final AttendanceRepository attendanceRepository;
    private final ExpenseRepository expenseRepository;
    private final ProductivityRepository productivityRepository;
    private final ProductivityService productivityService;
    private final StudentLifeScoreService studentLifeScoreService;
    private final SmartInsightsService smartInsightsService;

    public DashboardService(
            UserRepository userRepository,
            TaskRepository taskRepository,
            AttendanceRepository attendanceRepository,
            ExpenseRepository expenseRepository,
            ProductivityRepository productivityRepository,
            ProductivityService productivityService,
            StudentLifeScoreService studentLifeScoreService,
            SmartInsightsService smartInsightsService) {

        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
        this.attendanceRepository = attendanceRepository;
        this.expenseRepository = expenseRepository;
        this.productivityRepository = productivityRepository;
        this.productivityService = productivityService;
        this.studentLifeScoreService = studentLifeScoreService;
        this.smartInsightsService = smartInsightsService;
    }

    public Map<String, Object> getDashboard(int userId) {

        Map<String, Object> dashboard = new HashMap<>();

        // ==========================================
        // 1. USER
        // ==========================================

        User user = userRepository.findById(userId).orElse(null);

        dashboard.put("user", user);


        // ==========================================
        // 2. TASKS
        // ==========================================

        List<Task> tasks =
                taskRepository.findByUserId(userId);

        int completedTasks = 0;
        int pendingTasks = 0;

        for (Task task : tasks) {

            if ("COMPLETED".equalsIgnoreCase(task.getStatus())) {
                completedTasks++;
            } else {
                pendingTasks++;
            }
        }

        Map<String, Object> taskSummary = new HashMap<>();

        taskSummary.put("totalTasks", tasks.size());
        taskSummary.put("completedTasks", completedTasks);
        taskSummary.put("pendingTasks", pendingTasks);

        dashboard.put("taskSummary", taskSummary);


        // ==========================================
        // 3. ATTENDANCE
        // ==========================================

        List<Attendance> attendanceList =
                attendanceRepository.findByUserId(userId);

        int attendedClasses = 0;
        int totalClasses = 0;

        for (Attendance attendance : attendanceList) {

            attendedClasses += attendance.getAttendedClasses();
            totalClasses += attendance.getTotalClasses();
        }

        double attendancePercentage = 0;

        if (totalClasses > 0) {
            attendancePercentage =
                    ((double) attendedClasses / totalClasses) * 100;
        }

        Map<String, Object> attendanceSummary = new HashMap<>();

        attendanceSummary.put("attendedClasses", attendedClasses);
        attendanceSummary.put("totalClasses", totalClasses);
        attendanceSummary.put(
                "attendancePercentage",
                Math.round(attendancePercentage * 100.0) / 100.0
        );

        dashboard.put("attendanceSummary", attendanceSummary);


        // ==========================================
        // 4. EXPENSES
        // ==========================================

        List<Expense> expenses =
                expenseRepository.findByUserId(userId);

        double totalExpense = 0;

        for (Expense expense : expenses) {
            totalExpense += expense.getAmount();
        }

        Map<String, Object> expenseSummary = new HashMap<>();

        expenseSummary.put("totalExpenses", expenses.size());
        expenseSummary.put(
                "totalAmount",
                Math.round(totalExpense * 100.0) / 100.0
        );

        dashboard.put("expenseSummary", expenseSummary);


        // ==========================================
        // 5. PRODUCTIVITY
        // ==========================================

        List<Productivity> productivityList =
                productivityRepository.findByUserId(userId);

        double averageProductivity = 0;

        if (!productivityList.isEmpty()) {

            int totalProductivity = 0;

            for (Productivity productivity : productivityList) {
                totalProductivity += productivity.getProductivityScore();
            }

            averageProductivity =
                    (double) totalProductivity
                    / productivityList.size();
        }

        Map<String, Object> productivitySummary = new HashMap<>();

        productivitySummary.put(
                "totalProductivityDays",
                productivityList.size()
        );

        productivitySummary.put(
                "averageProductivity",
                Math.round(averageProductivity * 100.0) / 100.0
        );

        productivitySummary.put(
                "currentStreak",
                productivityService.calculateCurrentStreak(userId)
        );

        productivitySummary.put(
                "bestStreak",
                productivityService.calculateBestStreak(userId)
        );

        dashboard.put(
                "productivitySummary",
                productivitySummary
        );


        // ==========================================
        // 6. STUDENT LIFE SCORE
        // ==========================================

        String studentLifeScore =
                studentLifeScoreService.calculateScore(userId);

        dashboard.put(
                "studentLifeScore",
                studentLifeScore
        );


        // ==========================================
        // 7. SMART INSIGHTS
        // ==========================================

        List<String> insights =
                smartInsightsService.generateInsights(userId);

        dashboard.put(
                "smartInsights",
                insights
        );


        return dashboard;
    }
}

