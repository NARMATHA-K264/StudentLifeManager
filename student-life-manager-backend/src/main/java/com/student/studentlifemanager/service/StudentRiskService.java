package com.student.studentlifemanager.service;

import com.student.studentlifemanager.entity.Attendance;
import com.student.studentlifemanager.entity.Task;
import com.student.studentlifemanager.entity.Exam;

import com.student.studentlifemanager.repository.AttendanceRepository;
import com.student.studentlifemanager.repository.TaskRepository;
import com.student.studentlifemanager.repository.ExamRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
public class StudentRiskService {

    private final AttendanceRepository attendanceRepository;
    private final TaskRepository taskRepository;
    private final ExamRepository examRepository;
    private final StudentLifeScoreService scoreService;

    public StudentRiskService(
            AttendanceRepository attendanceRepository,
            TaskRepository taskRepository,
            ExamRepository examRepository,
            StudentLifeScoreService scoreService) {

        this.attendanceRepository = attendanceRepository;
        this.taskRepository = taskRepository;
        this.examRepository = examRepository;
        this.scoreService = scoreService;
    }

    public String calculateRisk(int userId) {

        // ==========================================
        // ATTENDANCE
        // ==========================================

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


        // ==========================================
        // TASKS
        // ==========================================

        List<Task> tasks =
                taskRepository.findByUserId(userId);

        int pendingTasks = 0;

        for (Task task : tasks) {

            if (!"COMPLETED".equalsIgnoreCase(
                    task.getStatus())) {

                pendingTasks++;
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
        // UPCOMING EXAMS
        // ==========================================

        List<Exam> exams =
                examRepository.findByUserId(userId);

        boolean examWithin3Days = false;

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

            if (daysRemaining >= 0
                    && daysRemaining <= 3
                    && !"COMPLETED".equalsIgnoreCase(
                            exam.getStatus())) {

                examWithin3Days = true;
                break;
            }
        }


        // ==========================================
        // RISK CALCULATION
        // ==========================================

        String riskLevel;

        List<String> reasons = new ArrayList<>();


        // HIGH RISK

        if (attendancePercentage < 75) {

            riskLevel = "🔴 HIGH RISK";

            reasons.add(
                    "Attendance is below 75%."
            );

        } else if (studentLifeScore < 40) {

            riskLevel = "🔴 HIGH RISK";

            reasons.add(
                    "Student Life Score is below 40."
            );

        } else if (pendingTasks >= 3
                && examWithin3Days) {

            riskLevel = "🔴 HIGH RISK";

            reasons.add(
                    "Multiple pending tasks and an exam is very close."
            );

        }

        // MEDIUM RISK

        else if (attendancePercentage < 85) {

            riskLevel = "🟡 MEDIUM RISK";

            reasons.add(
                    "Attendance needs improvement."
            );

        } else if (studentLifeScore < 60) {

            riskLevel = "🟡 MEDIUM RISK";

            reasons.add(
                    "Student Life Score is below 60."
            );

        } else if (pendingTasks >= 2) {

            riskLevel = "🟡 MEDIUM RISK";

            reasons.add(
                    "You have multiple pending tasks."
            );

        }

        // LOW RISK

        else {

            riskLevel = "🟢 LOW RISK";

            reasons.add(
                    "Your academic and financial activities are under control."
            );
        }


        // ==========================================
        // RECOMMENDATION
        // ==========================================

        String recommendation;

        if (riskLevel.contains("HIGH")) {

            recommendation =
                    "Take immediate action. "
                    + "Focus on attendance, pending tasks "
                    + "and upcoming exams.";

        } else if (riskLevel.contains("MEDIUM")) {

            recommendation =
                    "Improve your weakest area first. "
                    + "Complete pending tasks and maintain your attendance.";

        } else {

            recommendation =
                    "Great job! Continue maintaining "
                    + "your current academic and financial habits.";
        }


        // ==========================================
        // FINAL RESULT
        // ==========================================

        return String.format(
                "STUDENT RISK ANALYSIS%n%n"
                + "Risk Level: %s%n"
                + "Student Life Score: %.2f%n"
                + "Attendance: %.2f%%%n"
                + "Pending Tasks: %d%n%n"
                + "Reason:%n%s%n%n"
                + "Recommendation:%n%s",

                riskLevel,
                studentLifeScore,
                attendancePercentage,
                pendingTasks,
                String.join("\n", reasons),
                recommendation
        );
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
}