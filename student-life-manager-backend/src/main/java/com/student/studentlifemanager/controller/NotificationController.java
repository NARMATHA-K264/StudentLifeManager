
package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.Notification;
import com.student.studentlifemanager.repository.NotificationRepository;
import com.student.studentlifemanager.service.NotificationService;
import com.student.studentlifemanager.service.ReminderService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final ReminderService reminderService;
    private final NotificationService notificationService;

    public NotificationController(
            NotificationRepository notificationRepository,
            ReminderService reminderService,
            NotificationService notificationService) {

        this.notificationRepository = notificationRepository;
        this.reminderService = reminderService;
        this.notificationService = notificationService;
    }


    // ==========================================
    // ADD NOTIFICATION MANUALLY
    // ==========================================

    @PostMapping
    public Notification addNotification(
            @RequestBody Notification notification) {

        return notificationRepository.save(notification);
    }


    // ==========================================
    // GET ALL USER NOTIFICATIONS
    // ==========================================

    @GetMapping("/user/{userId}")
    public List<Notification> getUserNotifications(
            @PathVariable int userId) {

        return notificationRepository
                .findByUserId(userId);
    }


    // ==========================================
    // GET UNREAD NOTIFICATIONS
    // ==========================================

    @GetMapping("/user/{userId}/unread")
    public List<Notification> getUnreadNotifications(
            @PathVariable int userId) {

        return notificationRepository
                .findByUserIdAndReadStatus(
                        userId,
                        false
                );
    }


    // ==========================================
    // EXISTING REMINDER SYSTEM
    // ==========================================

    @GetMapping("/user/{userId}/generate")
    public List<Notification> generateReminders(
            @PathVariable int userId) {

        return reminderService
                .generateReminders(userId);
    }


    // ==========================================
    // NEW SMART NOTIFICATIONS
    // ==========================================

    @GetMapping("/user/{userId}/smart")
    public List<Notification> generateSmartNotifications(
            @PathVariable int userId) {

        return notificationService
                .generateSmartNotifications(userId);
    }


    // ==========================================
    // MARK AS READ
    // ==========================================

    @PutMapping("/{id}/read")
    public String markAsRead(
            @PathVariable int id) {

        Notification notification =
                notificationRepository
                        .findById(id)
                        .orElse(null);

        if (notification == null) {

            return "Notification not found";
        }

        notification.setReadStatus(true);

        notificationRepository.save(notification);

        return "Notification marked as read";
    }


    // ==========================================
    // DELETE NOTIFICATION
    // ==========================================

    @DeleteMapping("/{id}")
    public String deleteNotification(
            @PathVariable int id) {

        if (!notificationRepository.existsById(id)) {

            return "Notification not found";
        }

        notificationRepository.deleteById(id);

        return "Notification deleted successfully";
    }
}

