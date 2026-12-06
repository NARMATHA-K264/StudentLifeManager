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
public class RecommendationService {

    private final AttendanceRepository attendanceRepository;
    private final TaskRepository taskRepository;
    private final ExamRepository examRepository;
    private final StudentLifeScoreService scoreService;

    public RecommendationService(
            AttendanceRepository attendanceRepository,
            TaskRepository taskRepository,
            ExamRepository examRepository,
            StudentLifeScoreService scoreService) {

        this.attendanceRepository = attendanceRepository;
        this.taskRepository = taskRepository;
        this.examRepository = examRepository;
        this.scoreService = scoreService;
    }

    public List<String> generateRecommendations(int userId) {

        List<String> recommendations = new ArrayList<>();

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

        if (attendancePercentage < 75) {

            recommendations.add(
                    "🚨 Improve attendance immediately. "
                    + "Attend upcoming classes regularly."
            );

        } else if (attendancePercentage < 85) {

            recommendations.add(
                    "⚠️ Try to improve attendance above 85%."
            );

        } else {

            recommendations.add(
                    "✅ Attendance is healthy. Keep maintaining it."
            );
        }


        // ==========================================
        // TASKS
        // ==========================================

        List<Task> tasks =
                taskRepository.findByUserId(userId);

        int pendingTasks = 0;

        String firstPendingTask = null;

        for (Task task : tasks) {

            if (!"COMPLETED".equalsIgnoreCase(
                    task.getStatus())) {

                pendingTasks++;

                if (firstPendingTask == null) {
                    firstPendingTask = task.getTitle();
                }
            }
        }

        if (pendingTasks > 0) {

            recommendations.add(
                    "📚 Complete your pending task: "
                    + firstPendingTask
            );

        } else {

            recommendations.add(
                    "🎯 Great! You have no pending tasks."
            );
        }


        // ==========================================
        // EXAMS
        // ==========================================

        List<Exam> exams =
                examRepository.findByUserId(userId);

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

                recommendations.add(
                        "🚨 " + exam.getSubject()
                        + " exam is very close. "
                        + "Prioritize revision and practice questions."
                );

                break;
            }

            if (daysRemaining > 3
                    && daysRemaining <= 7
                    && !"COMPLETED".equalsIgnoreCase(
                            exam.getStatus())) {

                recommendations.add(
                        "📝 Start preparing for your "
                        + exam.getSubject()
                        + " exam now."
                );

                break;
            }
        }


        // ==========================================
        // STUDENT LIFE SCORE
        // ==========================================

        String scoreText =
                scoreService.calculateScore(userId);

        double score =
                extractScore(scoreText);

        if (score < 40) {

            recommendations.add(
                    "🔴 Your Student Life Score is low. "
                    + "Focus on your weakest areas first."
            );

        } else if (score < 60) {

            recommendations.add(
                    "🟡 Your Student Life Score can improve. "
                    + "Complete tasks and strengthen your study routine."
            );

        } else {

            recommendations.add(
                    "🌟 Your overall performance is good. "
                    + "Continue your current habits."
            );
        }


        // ==========================================
        // FINAL PRODUCTIVITY TIP
        // ==========================================

        recommendations.add(
                "💡 Daily tip: Complete one important academic "
                + "task before spending time on less important activities."
        );

        return recommendations;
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