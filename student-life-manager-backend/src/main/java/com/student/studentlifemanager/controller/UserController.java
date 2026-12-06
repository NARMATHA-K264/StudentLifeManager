package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.User;
import com.student.studentlifemanager.repository.UserRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Get all users
    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Add new user
    @PostMapping
    public User addUser(@RequestBody User user) {
        return userRepository.save(user);
    }
}