package com.student.studentlifemanager.service;

import com.student.studentlifemanager.entity.Attendance;
import com.student.studentlifemanager.entity.Expense;
import com.student.studentlifemanager.entity.Task;
import com.student.studentlifemanager.entity.Exam;

import com.student.studentlifemanager.repository.AttendanceRepository;
import com.student.studentlifemanager.repository.ExpenseRepository;
import com.student.studentlifemanager.repository.TaskRepository;
import com.student.studentlifemanager.repository.ExamRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class StudentLifeScoreService {

    private final AttendanceRepository attendanceRepository;
    private final TaskRepository taskRepository;
    private final ExpenseRepository expenseRepository;
    private final ExamRepository examRepository;

    public StudentLifeScoreService(
            AttendanceRepository attendanceRepository,
            TaskRepository taskRepository,
            ExpenseRepository expenseRepository,
            ExamRepository examRepository) {

        this.attendanceRepository = attendanceRepository;
        this.taskRepository = taskRepository;
        this.expenseRepository = expenseRepository;
        this.examRepository = examRepository;
    }

    public String calculateScore(int userId) {

        // ==========================================
        // 1. ATTENDANCE - 30%
        // ==========================================

        List<Attendance> attendanceList =
                attendanceRepository.findByUserId(userId);

        double attendanceScore = 0;

        if (!attendanceList.isEmpty()) {

            double attended = 0;
            double total = 0;

            for (Attendance attendance : attendanceList) {
                attended += attendance.getAttendedClasses();
                total += attendance.getTotalClasses();
            }

            if (total > 0) {
                attendanceScore = (attended / total) * 100;
            }
        }

        if (attendanceScore > 100) {
            attendanceScore = 100;
        }


        // ==========================================
        // 2. TASK COMPLETION - 25%
        // ==========================================

        List<Task> tasks =
                taskRepository.findByUserId(userId);

        double taskScore = 0;

        if (!tasks.isEmpty()) {

            int completed = 0;

            for (Task task : tasks) {

                if ("COMPLETED".equalsIgnoreCase(
                        task.getStatus())) {

                    completed++;
                }
            }

            taskScore =
                    ((double) completed / tasks.size()) * 100;
        }


        // ==========================================
        // 3. STUDY PLANNING - 20%
        // ==========================================

        double studyPlanningScore;

        if (tasks.size() >= 5) {
            studyPlanningScore = 100;
        } else if (tasks.size() == 4) {
            studyPlanningScore = 80;
        } else if (tasks.size() == 3) {
            studyPlanningScore = 60;
        } else if (tasks.size() == 2) {
            studyPlanningScore = 40;
        } else if (tasks.size() == 1) {
            studyPlanningScore = 20;
        } else {
            studyPlanningScore = 0;
        }


        // ==========================================
        // 4. FINANCIAL MANAGEMENT - 15%
        // ==========================================

        List<Expense> expenses =
                expenseRepository.findByUserId(userId);

        double totalExpense = 0;

        for (Expense expense : expenses) {
            totalExpense += expense.getAmount();
        }

        double financeScore;

        if (totalExpense <= 5000) {
            financeScore = 100;
        } else if (totalExpense <= 10000) {
            financeScore = 75;
        } else if (totalExpense <= 15000) {
            financeScore = 50;
        } else {
            financeScore = 25;
        }


        // ==========================================
        // 5. EXAM PREPARATION - 10%
        // ==========================================

        List<Exam> exams =
                examRepository.findByUserId(userId);

        double examPreparationScore = 100;

        LocalDate today = LocalDate.now();

        for (Exam exam : exams) {

            if (exam.getExamDate() == null) {
                continue;
            }

            long daysRemaining =
                    ChronoUnit.DAYS.between(
                            today,
                            exam.getExamDate()
                    );

            if (daysRemaining >= 0 && daysRemaining <= 3) {

                // Exam is very close
                if (!"COMPLETED".equalsIgnoreCase(
                        exam.getStatus())) {

                    examPreparationScore = 50;
                }
            }

            if (daysRemaining < 0) {
                continue;
            }
        }

        // No exams = neutral score
        if (exams.isEmpty()) {
            examPreparationScore = 100;
        }


        // ==========================================
        // FINAL SCORE
        // ==========================================

        double finalScore =
                (attendanceScore * 0.30)
                + (taskScore * 0.25)
                + (studyPlanningScore * 0.20)
                + (financeScore * 0.15)
                + (examPreparationScore * 0.10);


        // ==========================================
        // RETURN SCORE
        // ==========================================

        return String.format(
                "STUDENT LIFE SCORE 2.0: %.2f/100%n"
                + "Attendance (30%%): %.2f%n"
                + "Task Completion (25%%): %.2f%n"
                + "Study Planning (20%%): %.2f%n"
                + "Financial Management (15%%): %.2f%n"
                + "Exam Preparation (10%%): %.2f",

                finalScore,
                attendanceScore,
                taskScore,
                studyPlanningScore,
                financeScore,
                examPreparationScore
        );
    }
}