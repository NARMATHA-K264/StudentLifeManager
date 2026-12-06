package com.student.studentlifemanager.service;

import com.student.studentlifemanager.entity.Exam;
import com.student.studentlifemanager.repository.ExamRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
public class ExamPreparationService {

    private final ExamRepository examRepository;

    public ExamPreparationService(ExamRepository examRepository) {
        this.examRepository = examRepository;
    }

    public List<String> getPreparationAdvice(int userId) {

        List<String> advice = new ArrayList<>();

        List<Exam> exams =
                examRepository.findByUserId(userId);

        LocalDate today = LocalDate.now();

        if (exams.isEmpty()) {
            advice.add("📚 No exams are currently recorded.");
            advice.add("Add your upcoming exams to receive preparation advice.");
            return advice;
        }

        for (Exam exam : exams) {

            if (exam.getExamDate() == null) {
                continue;
            }

            long daysRemaining =
                    ChronoUnit.DAYS.between(
                            today,
                            exam.getExamDate()
                    );

            // Past exam
            if (daysRemaining < 0) {

                advice.add(
                        "✅ " + exam.getSubject()
                        + " exam has already passed."
                );

                continue;
            }

            // Exam today
            if (daysRemaining == 0) {

                advice.add(
                        "🚨 " + exam.getSubject()
                        + " exam is TODAY!"
                );

                advice.add(
                        "Focus on important topics and avoid starting new topics."
                );

                continue;
            }

            // Exam within 3 days
            if (daysRemaining <= 3) {

                advice.add(
                        "🔴 " + exam.getSubject()
                        + " exam is in "
                        + daysRemaining
                        + " day(s)."
                );

                advice.add(
                        "Prioritize revision and practice important questions."
                );

                continue;
            }

            // Exam within 7 days
            if (daysRemaining <= 7) {

                advice.add(
                        "🟠 " + exam.getSubject()
                        + " exam is in "
                        + daysRemaining
                        + " days."
                );

                advice.add(
                        "Create a daily revision schedule for this subject."
                );

                continue;
            }

            // Exam more than 7 days away
            advice.add(
                    "🟢 " + exam.getSubject()
                    + " exam is in "
                    + daysRemaining
                    + " days."
            );

            advice.add(
                    "You have enough time. Start preparation gradually."
            );
        }

        return advice;
    }
}