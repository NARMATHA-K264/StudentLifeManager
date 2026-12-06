package com.student.studentlifemanager.service;

import com.student.studentlifemanager.entity.Task;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Service
public class DeadlineRadarService {

    public String getUrgency(Task task) {

        if ("COMPLETED".equalsIgnoreCase(task.getStatus())) {
            return "COMPLETED";
        }

        long daysLeft = ChronoUnit.DAYS.between(
                LocalDate.now(),
                task.getDeadline()
        );

        if (daysLeft < 0) {
            return "OVERDUE";
        } else if (daysLeft == 0) {
            return "URGENT";
        } else if (daysLeft == 1) {
            return "HIGH";
        } else if (daysLeft <= 3) {
            return "MEDIUM";
        } else {
            return "LOW";
        }
    }
}