package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.User;
import com.student.studentlifemanager.repository.UserRepository;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/login")
@CrossOrigin(origins = {
        "http://127.0.0.1:5500",
        "http://localhost:5500"
})
public class LoginController {

    private final UserRepository userRepository;

    public LoginController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping
    public String login(@RequestBody User loginUser) {

        for (User user : userRepository.findAll()) {

            if (user.getEmail().equals(loginUser.getEmail())
                    && user.getPassword().equals(loginUser.getPassword())) {

                return "Login successful! Welcome " + user.getName();
            }
        }

        return "Invalid email or password";
    }
}