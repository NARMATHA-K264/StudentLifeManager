package com.student.studentlifemanager.service;

import com.student.studentlifemanager.entity.Attendance;
import org.springframework.stereotype.Service;

@Service
public class AttendancePredictorService {

    public String predict(Attendance attendance, double targetPercentage) {

        int attended = attendance.getAttendedClasses();
        int total = attendance.getTotalClasses();

        if (total == 0) {
            return "No classes recorded";
        }

        double currentPercentage =
                ((double) attended / total) * 100;

        // Already reached target
        if (currentPercentage >= targetPercentage) {
            return "Target already achieved. Current attendance: "
                    + String.format("%.2f", currentPercentage) + "%";
        }

        // Calculate classes needed
        int classesNeeded = 0;

        while (((double) (attended + classesNeeded)
                / (total + classesNeeded)) * 100 < targetPercentage) {

            classesNeeded++;
        }

        return "Attend the next " + classesNeeded
                + " classes continuously to reach "
                + targetPercentage + "%";
    }
}