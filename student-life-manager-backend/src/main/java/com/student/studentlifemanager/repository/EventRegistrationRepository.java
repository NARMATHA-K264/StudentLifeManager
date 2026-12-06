package com.student.studentlifemanager.repository;

import com.student.studentlifemanager.entity.EventRegistration;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EventRegistrationRepository
        extends JpaRepository<EventRegistration, Integer> {

    List<EventRegistration> findByUserId(int userId);

    List<EventRegistration> findByEventId(int eventId);
}