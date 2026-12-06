package com.student.studentlifemanager.repository;

import com.student.studentlifemanager.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository
        extends JpaRepository<Notification, Integer> {

    List<Notification> findByUserId(int userId);

    List<Notification> findByUserIdAndReadStatus(
            int userId, boolean readStatus);
}