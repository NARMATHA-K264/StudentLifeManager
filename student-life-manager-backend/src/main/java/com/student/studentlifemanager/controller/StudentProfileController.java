package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.StudentProfile;
import com.student.studentlifemanager.repository.StudentProfileRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/profiles")
public class StudentProfileController {

    private final StudentProfileRepository profileRepository;

    public StudentProfileController(StudentProfileRepository profileRepository) {
        this.profileRepository = profileRepository;
    }

    // Add profile
    @PostMapping
    public StudentProfile addProfile(@RequestBody StudentProfile profile) {
        return profileRepository.save(profile);
    }

    // Get all profiles
    @GetMapping
    public List<StudentProfile> getAllProfiles() {
        return profileRepository.findAll();
    }

    // Get profile by user ID
    @GetMapping("/user/{userId}")
    public StudentProfile getProfileByUserId(@PathVariable int userId) {
        return profileRepository.findByUserId(userId).orElse(null);
    }

    // Update profile
    @PutMapping("/user/{userId}")
    public StudentProfile updateProfile(
            @PathVariable int userId,
            @RequestBody StudentProfile updatedProfile) {

        StudentProfile profile =
                profileRepository.findByUserId(userId).orElse(null);

        if (profile == null) {
            return null;
        }

        profile.setDepartment(updatedProfile.getDepartment());
        profile.setYear(updatedProfile.getYear());
        profile.setCollege(updatedProfile.getCollege());
        profile.setPhone(updatedProfile.getPhone());

        return profileRepository.save(profile);
    }

    // Delete profile
    @DeleteMapping("/user/{userId}")
    public String deleteProfile(@PathVariable int userId) {

        StudentProfile profile =
                profileRepository.findByUserId(userId).orElse(null);

        if (profile == null) {
            return "Profile not found";
        }

        profileRepository.delete(profile);

        return "Profile deleted successfully";
    }
}