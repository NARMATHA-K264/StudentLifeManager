package com.student.studentlifemanager.service;

import com.student.studentlifemanager.entity.Exam;
import com.student.studentlifemanager.entity.Task;
import com.student.studentlifemanager.entity.Notification;

import com.student.studentlifemanager.repository.ExamRepository;
import com.student.studentlifemanager.repository.TaskRepository;
import com.student.studentlifemanager.repository.NotificationRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ReminderService {

    private final ExamRepository examRepository;
    private final TaskRepository taskRepository;
    private final NotificationRepository notificationRepository;

    public ReminderService(
            ExamRepository examRepository,
            TaskRepository taskRepository,
            NotificationRepository notificationRepository) {

        this.examRepository = examRepository;
        this.taskRepository = taskRepository;
        this.notificationRepository = notificationRepository;
    }

    public List<Notification> generateReminders(int userId) {

        LocalDate today = LocalDate.now();

        // ---------------- EXAMS ----------------

        List<Exam> exams = examRepository.findByUserId(userId);

        for (Exam exam : exams) {

            if (exam.getExamDate() != null
                    && !exam.getExamDate().isBefore(today)
                    && !exam.getExamDate().isAfter(today.plusDays(7))) {

                String title = "Upcoming Exam";

                String message = exam.getSubject()
                        + " exam is on "
                        + exam.getExamDate();

                createIfNotExists(
                        userId,
                        title,
                        message,
                        "EXAM"
                );
            }
        }

        // ---------------- TASKS ----------------

        List<Task> tasks = taskRepository.findByUserId(userId);

        for (Task task : tasks) {

            if ("PENDING".equalsIgnoreCase(task.getStatus())) {

                String title = "Pending Task";

                String message = "Complete: "
                        + task.getTitle();

                createIfNotExists(
                        userId,
                        title,
                        message,
                        "TASK"
                );
            }
        }

        return notificationRepository
                .findByUserIdAndReadStatus(userId, false);
    }

    // Create notification only if it does not already exist
    private void createIfNotExists(
            int userId,
            String title,
            String message,
            String type) {

        List<Notification> existing =
                notificationRepository.findByUserId(userId);

        for (Notification notification : existing) {

            if (notification.getTitle().equals(title)
                    && notification.getMessage().equals(message)
                    && notification.getType().equals(type)
                    && !notification.isReadStatus()) {

                return;
            }
        }

        Notification notification = new Notification();

        notification.setUserId(userId);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setReadStatus(false);

        notificationRepository.save(notification);
    }
}