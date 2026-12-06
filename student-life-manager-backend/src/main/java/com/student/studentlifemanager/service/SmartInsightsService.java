
package com.student.studentlifemanager.service;

import com.student.studentlifemanager.entity.Attendance;
import com.student.studentlifemanager.entity.Expense;
import com.student.studentlifemanager.entity.Task;
import com.student.studentlifemanager.repository.AttendanceRepository;
import com.student.studentlifemanager.repository.ExpenseRepository;
import com.student.studentlifemanager.repository.TaskRepository;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class SmartInsightsService {

    private final AttendanceRepository attendanceRepository;
    private final TaskRepository taskRepository;
    private final ExpenseRepository expenseRepository;

    public SmartInsightsService(
            AttendanceRepository attendanceRepository,
            TaskRepository taskRepository,
            ExpenseRepository expenseRepository) {

        this.attendanceRepository = attendanceRepository;
        this.taskRepository = taskRepository;
        this.expenseRepository = expenseRepository;
    }

    public List<String> generateInsights(int userId) {

        List<String> insights = new ArrayList<>();

        // ---------------- ATTENDANCE ----------------

        List<Attendance> attendanceList =
                attendanceRepository.findByUserId(userId);

        double attendancePercentage = 0;

        if (!attendanceList.isEmpty()) {

            int attended = 0;
            int total = 0;

            for (Attendance attendance : attendanceList) {
                attended += attendance.getAttendedClasses();
                total += attendance.getTotalClasses();
            }

            if (total > 0) {
                attendancePercentage =
                        ((double) attended / total) * 100;
            }
        }

        if (attendancePercentage < 75) {

            insights.add(
                    "🚨 Attendance is below 75%. " +
                    "Attend upcoming classes regularly to avoid attendance shortage."
            );

        } else if (attendancePercentage < 85) {

            insights.add(
                    "⚠️ Attendance is acceptable but can improve. " +
                    "Try to maintain above 85%."
            );

        } else {

            insights.add(
                    "✅ Excellent attendance. Keep maintaining it."
            );
        }

        // ---------------- TASKS ----------------

        List<Task> tasks =
                taskRepository.findByUserId(userId);

        int pendingTasks = 0;

        for (Task task : tasks) {

            if (!"COMPLETED".equalsIgnoreCase(task.getStatus())) {
                pendingTasks++;
            }
        }

        if (pendingTasks >= 3) {

            insights.add(
                    "📚 You have " + pendingTasks +
                    " pending tasks. Prioritize the closest deadlines."
            );

        } else if (pendingTasks > 0) {

            insights.add(
                    "📌 You have " + pendingTasks +
                    " pending task(s). Try completing them today."
            );

        } else if (!tasks.isEmpty()) {

            insights.add(
                    "🎯 Great work! All your recorded tasks are completed."
            );
        }

        // ---------------- EXPENSES ----------------

        List<Expense> expenses =
                expenseRepository.findByUserId(userId);

        double totalExpense = 0;

        for (Expense expense : expenses) {
            totalExpense += expense.getAmount();
        }

        if (totalExpense > 10000) {

            insights.add(
                    "🚨 Your recorded spending is ₹" +
                    String.format(Locale.US, "%.2f", totalExpense) +
                    ". Review your expenses and reduce unnecessary spending."
            );

        } else if (totalExpense > 5000) {

            insights.add(
                    "⚠️ Your spending has crossed ₹5,000. " +
                    "Keep an eye on your budget."
            );

        } else {

            insights.add(
                    "💰 Your spending is currently under ₹5,000. " +
                    "Good financial control."
            );
        }

        // ---------------- GENERAL INSIGHT ----------------

        if (attendancePercentage >= 85
                && pendingTasks <= 1
                && totalExpense <= 5000) {

            insights.add(
                    "🌟 Overall performance is strong. " +
                    "You are maintaining a healthy balance between academics and finances."
            );

        } else {

            insights.add(
                    "🧠 Focus on your weakest area first. " +
                    "Small improvements every day can increase your Student Life Score."
            );
        }

        return insights;
    }
}
