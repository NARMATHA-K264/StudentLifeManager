
package com.student.studentlifemanager.service;

import com.student.studentlifemanager.entity.Attendance;
import com.student.studentlifemanager.entity.Exam;
import com.student.studentlifemanager.entity.Expense;
import com.student.studentlifemanager.entity.StudyPlan;
import com.student.studentlifemanager.entity.Task;

import com.student.studentlifemanager.repository.AttendanceRepository;
import com.student.studentlifemanager.repository.ExamRepository;
import com.student.studentlifemanager.repository.ExpenseRepository;
import com.student.studentlifemanager.repository.StudyPlanRepository;
import com.student.studentlifemanager.repository.TaskRepository;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class PerformanceAnalyticsService {

    private final AttendanceRepository attendanceRepository;
    private final TaskRepository taskRepository;
    private final ExamRepository examRepository;
    private final ExpenseRepository expenseRepository;
    private final StudyPlanRepository studyPlanRepository;
    private final StudentLifeScoreService scoreService;
    private final StudentRiskService riskService;

    public PerformanceAnalyticsService(
            AttendanceRepository attendanceRepository,
            TaskRepository taskRepository,
            ExamRepository examRepository,
            ExpenseRepository expenseRepository,
            StudyPlanRepository studyPlanRepository,
            StudentLifeScoreService scoreService,
            StudentRiskService riskService) {

        this.attendanceRepository = attendanceRepository;
        this.taskRepository = taskRepository;
        this.examRepository = examRepository;
        this.expenseRepository = expenseRepository;
        this.studyPlanRepository = studyPlanRepository;
        this.scoreService = scoreService;
        this.riskService = riskService;
    }

    public Map<String, Object> generateAnalytics(int userId) {

        Map<String, Object> analytics =
                new LinkedHashMap<>();

        // ==========================================
        // ATTENDANCE
        // ==========================================

        List<Attendance> attendanceList =
                attendanceRepository.findByUserId(userId);

        double attendancePercentage = 0;

        int attendedClasses = 0;
        int totalClasses = 0;

        for (Attendance attendance : attendanceList) {

            attendedClasses +=
                    attendance.getAttendedClasses();

            totalClasses +=
                    attendance.getTotalClasses();
        }

        if (totalClasses > 0) {

            attendancePercentage =
                    ((double) attendedClasses
                            / totalClasses) * 100;
        }


        // ==========================================
        // TASKS
        // ==========================================

        List<Task> tasks =
                taskRepository.findByUserId(userId);

        int completedTasks = 0;
        int pendingTasks = 0;

        for (Task task : tasks) {

            if ("COMPLETED".equalsIgnoreCase(
                    task.getStatus())) {

                completedTasks++;

            } else {

                pendingTasks++;
            }
        }

        double taskCompletionRate = 0;

        if (!tasks.isEmpty()) {

            taskCompletionRate =
                    ((double) completedTasks
                            / tasks.size()) * 100;
        }


        // ==========================================
        // STUDY PLANS
        // ==========================================

        List<StudyPlan> studyPlans =
                studyPlanRepository.findByUserId(userId);

        int completedStudyPlans = 0;
        int pendingStudyPlans = 0;

        for (StudyPlan plan : studyPlans) {

            if ("COMPLETED".equalsIgnoreCase(
                    plan.getStatus())) {

                completedStudyPlans++;

            } else {

                pendingStudyPlans++;
            }
        }

        double studyPlanCompletionRate = 0;

        if (!studyPlans.isEmpty()) {

            studyPlanCompletionRate =
                    ((double) completedStudyPlans
                            / studyPlans.size()) * 100;
        }


        // ==========================================
        // EXPENSES
        // ==========================================

        List<Expense> expenses =
                expenseRepository.findByUserId(userId);

        double totalExpenses = 0;

        for (Expense expense : expenses) {

            totalExpenses += expense.getAmount();
        }


        // ==========================================
        // EXAMS
        // ==========================================

        List<Exam> exams =
                examRepository.findByUserId(userId);

        int totalExams = exams.size();
        int completedExams = 0;
        int upcomingExams = 0;

        java.time.LocalDate today =
                java.time.LocalDate.now();

        for (Exam exam : exams) {

            if ("COMPLETED".equalsIgnoreCase(
                    exam.getStatus())) {

                completedExams++;
            }

            if (exam.getExamDate() != null
                    && !exam.getExamDate().isBefore(today)
                    && !"COMPLETED".equalsIgnoreCase(
                    exam.getStatus())) {

                upcomingExams++;
            }
        }


        // ==========================================
        // STUDENT LIFE SCORE
        // ==========================================

        String scoreText =
                scoreService.calculateScore(userId);

        double studentLifeScore =
                extractScore(scoreText);


        // ==========================================
        // RISK
        // ==========================================

        String riskAnalysis =
                riskService.calculateRisk(userId);

        String riskLevel =
                extractRiskLevel(riskAnalysis);


        // ==========================================
        // STRENGTHS
        // ==========================================

        List<String> strengths =
                new ArrayList<>();

        if (attendancePercentage >= 85) {

            strengths.add(
                    "Excellent attendance"
            );
        }

        if (taskCompletionRate >= 75) {

            strengths.add(
                    "Strong task completion"
            );
        }

        if (studyPlanCompletionRate >= 75) {

            strengths.add(
                    "Good study-plan consistency"
            );
        }

        if (totalExpenses <= 5000) {

            strengths.add(
                    "Good financial management"
            );
        }

        if (strengths.isEmpty()) {

            strengths.add(
                    "Keep improving your daily academic habits"
            );
        }


        // ==========================================
        // WEAKNESSES
        // ==========================================

        List<String> weaknesses =
                new ArrayList<>();

        if (attendancePercentage < 75) {

            weaknesses.add(
                    "Low attendance"
            );
        }

        if (taskCompletionRate < 60) {

            weaknesses.add(
                    "Low task completion"
            );
        }

        if (studyPlanCompletionRate < 60) {

            weaknesses.add(
                    "Study-plan completion needs improvement"
            );
        }

        if (totalExpenses > 10000) {

            weaknesses.add(
                    "High recorded expenses"
            );
        }

        if (weaknesses.isEmpty()) {

            weaknesses.add(
                    "No major weakness detected"
            );
        }


        // ==========================================
        // RECOMMENDATIONS
        // ==========================================

        List<String> recommendations =
                new ArrayList<>();

        if (attendancePercentage < 75) {

            recommendations.add(
                    "Prioritize attending upcoming classes."
            );
        }

        if (taskCompletionRate < 60) {

            recommendations.add(
                    "Complete your pending tasks before taking new ones."
            );
        }

        if (studyPlanCompletionRate < 60) {

            recommendations.add(
                    "Follow your study plans consistently."
            );
        }

        if (upcomingExams > 0) {

            recommendations.add(
                    "Prepare early for your upcoming exams."
            );
        }

        if (totalExpenses > 10000) {

            recommendations.add(
                    "Review your expenses and reduce unnecessary spending."
            );
        }

        if (recommendations.isEmpty()) {

            recommendations.add(
                    "Excellent work! Continue maintaining your current habits."
            );
        }


        // ==========================================
        // FINAL ANALYTICS
        // ==========================================

        analytics.put(
                "userId",
                userId
        );

        analytics.put(
                "studentLifeScore",
                studentLifeScore
        );

        analytics.put(
                "riskLevel",
                riskLevel
        );

        analytics.put(
                "attendancePercentage",
                round(attendancePercentage)
        );

        analytics.put(
                "totalTasks",
                tasks.size()
        );

        analytics.put(
                "completedTasks",
                completedTasks
        );

        analytics.put(
                "pendingTasks",
                pendingTasks
        );

        analytics.put(
                "taskCompletionRate",
                round(taskCompletionRate)
        );

        analytics.put(
                "totalStudyPlans",
                studyPlans.size()
        );

        analytics.put(
                "completedStudyPlans",
                completedStudyPlans
        );

        analytics.put(
                "pendingStudyPlans",
                pendingStudyPlans
        );

        analytics.put(
                "studyPlanCompletionRate",
                round(studyPlanCompletionRate)
        );

        analytics.put(
                "totalExams",
                totalExams
        );

        analytics.put(
                "completedExams",
                completedExams
        );

        analytics.put(
                "upcomingExams",
                upcomingExams
        );

        analytics.put(
                "totalExpenses",
                round(totalExpenses)
        );

        analytics.put(
                "strengths",
                strengths
        );

        analytics.put(
                "weaknesses",
                weaknesses
        );

        analytics.put(
                "recommendations",
                recommendations
        );

        return analytics;
    }


    // ==========================================
    // EXTRACT SCORE
    // ==========================================

    private double extractScore(String scoreText) {

        try {

            String[] parts =
                    scoreText.split(":");

            String scorePart =
                    parts[1].split("/")[0].trim();

            return Double.parseDouble(scorePart);

        } catch (Exception e) {

            return 0;
        }
    }


    // ==========================================
    // EXTRACT RISK LEVEL
    // ==========================================

    private String extractRiskLevel(
            String riskAnalysis) {

        try {

            String[] lines =
                    riskAnalysis.split("\\r?\\n");

            for (String line : lines) {

                if (line.startsWith("Risk Level:")) {

                    return line
                            .substring("Risk Level:".length())
                            .trim();
                }
            }

        } catch (Exception e) {

            // Return default below
        }

        return "UNKNOWN";
    }


    // ==========================================
    // ROUND VALUE
    // ==========================================

    private double round(double value) {

        return Math.round(value * 100.0) / 100.0;
    }
}

