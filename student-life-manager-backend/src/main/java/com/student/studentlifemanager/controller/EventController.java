package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.Event;
import com.student.studentlifemanager.entity.EventRegistration;
import com.student.studentlifemanager.repository.EventRepository;
import com.student.studentlifemanager.repository.EventRegistrationRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/events")
public class EventController {

    private final EventRepository eventRepository;
    private final EventRegistrationRepository registrationRepository;

    public EventController(
            EventRepository eventRepository,
            EventRegistrationRepository registrationRepository) {

        this.eventRepository = eventRepository;
        this.registrationRepository = registrationRepository;
    }

    // Create event
    @PostMapping
    public Event createEvent(@RequestBody Event event) {
        return eventRepository.save(event);
    }

    // Get all events
    @GetMapping
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    // Register student for event
    @PostMapping("/register")
    public EventRegistration registerForEvent(
            @RequestBody EventRegistration registration) {

        return registrationRepository.save(registration);
    }

    // Get student's registered events
    @GetMapping("/user/{userId}")
    public List<EventRegistration> getUserEvents(
            @PathVariable int userId) {

        return registrationRepository.findByUserId(userId);
    }

    // Get number of registrations for an event
    @GetMapping("/{eventId}/registrations")
    public int getRegistrationCount(
            @PathVariable int eventId) {

        return registrationRepository
                .findByEventId(eventId)
                .size();
    }

    // Delete event
    @DeleteMapping("/{id}")
    public String deleteEvent(@PathVariable int id) {

        if (!eventRepository.existsById(id)) {
            return "Event not found";
        }

        eventRepository.deleteById(id);

        return "Event deleted successfully";
    }
}