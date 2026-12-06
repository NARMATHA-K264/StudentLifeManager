package com.student.studentlifemanager.repository;

import com.student.studentlifemanager.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Integer> {

}