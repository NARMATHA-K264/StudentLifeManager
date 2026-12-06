package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.Attendance;
import com.student.studentlifemanager.repository.AttendanceRepository;
import com.student.studentlifemanager.service.AttendancePredictorService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/attendance")
public class AttendanceController {

    private final AttendanceRepository attendanceRepository;
    private final AttendancePredictorService predictorService;

    public AttendanceController(
            AttendanceRepository attendanceRepository,
            AttendancePredictorService predictorService) {

        this.attendanceRepository = attendanceRepository;
        this.predictorService = predictorService;
    }

    // Add attendance
    @PostMapping
    public Attendance addAttendance(@RequestBody Attendance attendance) {
        return attendanceRepository.save(attendance);
    }

    // Get all attendance
    @GetMapping
    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }

    // Get user's attendance
    @GetMapping("/user/{userId}")
    public List<Attendance> getUserAttendance(@PathVariable int userId) {
        return attendanceRepository.findByUserId(userId);
    }

    // Calculate attendance percentage
    @GetMapping("/{id}/percentage")
    public String getPercentage(@PathVariable int id) {

        Attendance attendance =
                attendanceRepository.findById(id).orElse(null);

        if (attendance == null) {
            return "Attendance record not found";
        }

        if (attendance.getTotalClasses() == 0) {
            return "0%";
        }

        double percentage =
                ((double) attendance.getAttendedClasses()
                        / attendance.getTotalClasses()) * 100;

        return String.format("%.2f%%", percentage);
    }

    // Attendance Predictor
    @GetMapping("/{id}/predict")
    public String predictAttendance(
            @PathVariable int id,
            @RequestParam(defaultValue = "75") double target) {

        Attendance attendance =
                attendanceRepository.findById(id).orElse(null);

        if (attendance == null) {
            return "Attendance record not found";
        }

        return predictorService.predict(attendance, target);
    }

    // Delete attendance
    @DeleteMapping("/{id}")
    public String deleteAttendance(@PathVariable int id) {

        if (!attendanceRepository.existsById(id)) {
            return "Attendance record not found";
        }

        attendanceRepository.deleteById(id);

        return "Attendance deleted successfully";
    }
}