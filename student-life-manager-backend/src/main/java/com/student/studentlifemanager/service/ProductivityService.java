package com.student.studentlifemanager.service;

import com.student.studentlifemanager.entity.Productivity;
import com.student.studentlifemanager.repository.ProductivityRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
public class ProductivityService {

    private final ProductivityRepository productivityRepository;

    public ProductivityService(ProductivityRepository productivityRepository) {
        this.productivityRepository = productivityRepository;
    }

    // Create or update today's productivity
    public Productivity saveDailyProductivity(
            int userId,
            int completedTasks,
            int completedStudyPlans,
            boolean attendanceMarked) {

        LocalDate today = LocalDate.now();

        Optional<Productivity> existing =
                productivityRepository.findByUserIdAndActivityDate(
                        userId, today);

        Productivity productivity;

        if (existing.isPresent()) {
            productivity = existing.get();
        } else {
            productivity = new Productivity();
            productivity.setUserId(userId);
            productivity.setActivityDate(today);
        }

        productivity.setCompletedTasks(completedTasks);
        productivity.setCompletedStudyPlans(completedStudyPlans);
        productivity.setAttendanceMarked(attendanceMarked);

        int score = calculateProductivityScore(
                completedTasks,
                completedStudyPlans,
                attendanceMarked);

        productivity.setProductivityScore(score);

        return productivityRepository.save(productivity);
    }

    // Calculate daily productivity score
    private int calculateProductivityScore(
            int completedTasks,
            int completedStudyPlans,
            boolean attendanceMarked) {

        int score = 0;

        // Tasks: maximum 50 points
        if (completedTasks >= 3) {
            score += 50;
        } else {
            score += completedTasks * 15;

            if (score > 50) {
                score = 50;
            }
        }

        // Study plans: maximum 30 points
        if (completedStudyPlans >= 2) {
            score += 30;
        } else {
            score += completedStudyPlans * 15;
        }

        // Attendance: 20 points
        if (attendanceMarked) {
            score += 20;
        }

        return Math.min(score, 100);
    }

    // Get all productivity records
    public List<Productivity> getUserProductivity(int userId) {

        return productivityRepository.findByUserId(userId);
    }

    // Get today's productivity
    public Productivity getTodayProductivity(int userId) {

        return productivityRepository
                .findByUserIdAndActivityDate(
                        userId,
                        LocalDate.now())
                .orElse(null);
    }

    // Calculate current streak
    public int calculateCurrentStreak(int userId) {

        List<Productivity> records =
                productivityRepository.findByUserId(userId);

        if (records.isEmpty()) {
            return 0;
        }

        Set<LocalDate> dates = new HashSet<>();

        for (Productivity record : records) {
            dates.add(record.getActivityDate());
        }

        LocalDate currentDate = LocalDate.now();

        // If there is no activity today,
        // start checking from yesterday.
        if (!dates.contains(currentDate)) {
            currentDate = currentDate.minusDays(1);
        }

        int streak = 0;

        while (dates.contains(currentDate)) {
            streak++;
            currentDate = currentDate.minusDays(1);
        }

        return streak;
    }

    // Calculate best streak
    public int calculateBestStreak(int userId) {

        List<Productivity> records =
                productivityRepository.findByUserId(userId);

        if (records.isEmpty()) {
            return 0;
        }

        Set<LocalDate> dates = new HashSet<>();

        for (Productivity record : records) {
            dates.add(record.getActivityDate());
        }

        List<LocalDate> sortedDates =
                new ArrayList<>(dates);

        Collections.sort(sortedDates);

        int bestStreak = 1;
        int currentStreak = 1;

        for (int i = 1; i < sortedDates.size(); i++) {

            LocalDate previous = sortedDates.get(i - 1);
            LocalDate current = sortedDates.get(i);

            if (current.equals(previous.plusDays(1))) {

                currentStreak++;

                if (currentStreak > bestStreak) {
                    bestStreak = currentStreak;
                }

            } else {

                currentStreak = 1;
            }
        }

        return bestStreak;
    }

    // Generate complete productivity summary
    public Map<String, Object> getProductivitySummary(int userId) {

        List<Productivity> records =
                productivityRepository.findByUserId(userId);

        Map<String, Object> summary =
                new LinkedHashMap<>();

        int currentStreak = calculateCurrentStreak(userId);
        int bestStreak = calculateBestStreak(userId);

        int totalDays = records.size();

        int totalScore = 0;

        for (Productivity record : records) {
            totalScore += record.getProductivityScore();
        }

        double averageScore = 0;

        if (totalDays > 0) {
            averageScore =
                    (double) totalScore / totalDays;
        }

        summary.put("userId", userId);
        summary.put("totalProductivityDays", totalDays);
        summary.put("currentStreak", currentStreak);
        summary.put("bestStreak", bestStreak);
        summary.put("averageProductivityScore",
                Math.round(averageScore * 100.0) / 100.0);

        if (currentStreak >= 7) {
            summary.put(
                    "streakStatus",
                    "Excellent! You have maintained a 7+ day streak.");
        } else if (currentStreak >= 3) {
            summary.put(
                    "streakStatus",
                    "Good job! Keep your streak going.");
        } else if (currentStreak > 0) {
            summary.put(
                    "streakStatus",
                    "You have started a streak. Keep going!");
        } else {
            summary.put(
                    "streakStatus",
                    "Start your productivity streak today.");
        }

        if (averageScore >= 80) {
            summary.put(
                    "productivityLevel",
                    "Excellent");
        } else if (averageScore >= 60) {
            summary.put(
                    "productivityLevel",
                    "Good");
        } else if (averageScore >= 40) {
            summary.put(
                    "productivityLevel",
                    "Average");
        } else {
            summary.put(
                    "productivityLevel",
                    "Needs Improvement");
        }

        return summary;
    }
}