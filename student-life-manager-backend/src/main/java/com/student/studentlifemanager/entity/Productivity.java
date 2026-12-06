package com.student.studentlifemanager.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "productivity")
public class Productivity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    private int userId;

    private LocalDate activityDate;

    private int completedTasks;

    private int completedStudyPlans;

    private boolean attendanceMarked;

    private int productivityScore;

    public Productivity() {
    }

    public Productivity(
            int id,
            int userId,
            LocalDate activityDate,
            int completedTasks,
            int completedStudyPlans,
            boolean attendanceMarked,
            int productivityScore) {

        this.id = id;
        this.userId = userId;
        this.activityDate = activityDate;
        this.completedTasks = completedTasks;
        this.completedStudyPlans = completedStudyPlans;
        this.attendanceMarked = attendanceMarked;
        this.productivityScore = productivityScore;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public int getUserId() {
        return userId;
    }

    public void setUserId(int userId) {
        this.userId = userId;
    }

    public LocalDate getActivityDate() {
        return activityDate;
    }

    public void setActivityDate(LocalDate activityDate) {
        this.activityDate = activityDate;
    }

    public int getCompletedTasks() {
        return completedTasks;
    }

    public void setCompletedTasks(int completedTasks) {
        this.completedTasks = completedTasks;
    }

    public int getCompletedStudyPlans() {
        return completedStudyPlans;
    }

    public void setCompletedStudyPlans(int completedStudyPlans) {
        this.completedStudyPlans = completedStudyPlans;
    }

    public boolean isAttendanceMarked() {
        return attendanceMarked;
    }

    public void setAttendanceMarked(boolean attendanceMarked) {
        this.attendanceMarked = attendanceMarked;
    }

    public int getProductivityScore() {
        return productivityScore;
    }

    public void setProductivityScore(int productivityScore) {
        this.productivityScore = productivityScore;
    }
}