package com.student.studentlifemanager.repository;

import com.student.studentlifemanager.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventRepository extends JpaRepository<Event, Integer> {
}