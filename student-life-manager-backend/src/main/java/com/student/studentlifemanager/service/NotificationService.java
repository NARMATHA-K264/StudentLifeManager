
package com.student.studentlifemanager.service;

import com.student.studentlifemanager.entity.Attendance;
import com.student.studentlifemanager.entity.Exam;
import com.student.studentlifemanager.entity.Notification;
import com.student.studentlifemanager.entity.Task;

import com.student.studentlifemanager.repository.AttendanceRepository;
import com.student.studentlifemanager.repository.ExamRepository;
import com.student.studentlifemanager.repository.NotificationRepository;
import com.student.studentlifemanager.repository.TaskRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final AttendanceRepository attendanceRepository;
    private final TaskRepository taskRepository;
    private final ExamRepository examRepository;
    private final StudentLifeScoreService scoreService;

    public NotificationService(
            NotificationRepository notificationRepository,
            AttendanceRepository attendanceRepository,
            TaskRepository taskRepository,
            ExamRepository examRepository,
            StudentLifeScoreService scoreService) {

        this.notificationRepository = notificationRepository;
        this.attendanceRepository = attendanceRepository;
        this.taskRepository = taskRepository;
        this.examRepository = examRepository;
        this.scoreService = scoreService;
    }

    public List<Notification> generateSmartNotifications(int userId) {

        List<Notification> notifications = new ArrayList<>();

        // ==========================================
        // 1. ATTENDANCE ALERT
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

        if (attendancePercentage > 0
                && attendancePercentage < 75) {

            Notification notification = createNotification(
                    userId,
                    "Attendance Alert",
                    "Your attendance is below 75%. "
                            + "Attend upcoming classes regularly.",
                    "ATTENDANCE"
            );

            notifications.add(notification);
        }


        // ==========================================
        // 2. PENDING TASK ALERTS
        // ==========================================

        List<Task> tasks =
                taskRepository.findByUserId(userId);

        for (Task task : tasks) {

            if (!"COMPLETED".equalsIgnoreCase(
                    task.getStatus())) {

                Notification notification = createNotification(
                        userId,
                        "Pending Task",
                        "Complete: " + task.getTitle(),
                        "TASK"
                );

                notifications.add(notification);
            }
        }


        // ==========================================
        // 3. UPCOMING EXAM ALERTS
        // ==========================================

        List<Exam> exams =
                examRepository.findByUserId(userId);

        LocalDate today = LocalDate.now();

        for (Exam exam : exams) {

            if (exam.getExamDate() == null) {
                continue;
            }

            if ("COMPLETED".equalsIgnoreCase(
                    exam.getStatus())) {

                continue;
            }

            long daysRemaining =
                    ChronoUnit.DAYS.between(
                            today,
                            exam.getExamDate()
                    );

            if (daysRemaining >= 0
                    && daysRemaining <= 3) {

                String message;

                if (daysRemaining == 0) {

                    message =
                            exam.getSubject()
                            + " exam is today. "
                            + "Start your final revision.";

                } else {

                    message =
                            exam.getSubject()
                            + " exam is in "
                            + daysRemaining
                            + " day(s). "
                            + "Start preparing now.";
                }

                Notification notification = createNotification(
                        userId,
                        "Upcoming Exam",
                        message,
                        "EXAM"
                );

                notifications.add(notification);
            }
        }


        // ==========================================
        // 4. STUDENT LIFE SCORE ALERT
        // ==========================================

        String scoreText =
                scoreService.calculateScore(userId);

        double score =
                extractScore(scoreText);

        if (score < 40) {

            Notification notification = createNotification(
                    userId,
                    "Low Student Life Score",
                    "Your Student Life Score is below 40. "
                            + "Focus on attendance, tasks and study planning.",
                    "SCORE"
            );

            notifications.add(notification);

        } else if (score < 60) {

            Notification notification = createNotification(
                    userId,
                    "Score Improvement",
                    "Your Student Life Score is below 60. "
                            + "Complete pending tasks to improve your score.",
                    "SCORE"
            );

            notifications.add(notification);
        }


        // ==========================================
        // 5. POSITIVE NOTIFICATION
        // ==========================================

        if (attendancePercentage >= 85
                && score >= 60) {

            Notification notification = createNotification(
                    userId,
                    "Great Progress",
                    "Your attendance and Student Life Score "
                            + "are looking good. Keep it up!",
                    "SUCCESS"
            );

            notifications.add(notification);
        }

        return notifications;
    }


    // ==========================================
    // CREATE NOTIFICATION
    // ==========================================

    private Notification createNotification(
            int userId,
            String title,
            String message,
            String type) {

        Notification notification = new Notification();

        notification.setUserId(userId);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setReadStatus(false);

        return notificationRepository.save(notification);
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

