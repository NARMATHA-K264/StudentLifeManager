package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.Task;
import com.student.studentlifemanager.repository.TaskRepository;
import com.student.studentlifemanager.service.DeadlineRadarService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tasks")
public class TaskController {

    private final TaskRepository taskRepository;
    private final DeadlineRadarService deadlineRadarService;

    public TaskController(TaskRepository taskRepository,
                          DeadlineRadarService deadlineRadarService) {
        this.taskRepository = taskRepository;
        this.deadlineRadarService = deadlineRadarService;
    }

    // Add task
    @PostMapping
    public Task addTask(@RequestBody Task task) {
        return taskRepository.save(task);
    }

    // Get all tasks
    @GetMapping
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    // Get tasks for a user
    @GetMapping("/user/{userId}")
    public List<Task> getUserTasks(@PathVariable int userId) {
        return taskRepository.findByUserId(userId);
    }

    // Deadline Radar
    @GetMapping("/{id}/radar")
    public String getDeadlineRadar(@PathVariable int id) {

        Task task = taskRepository.findById(id).orElse(null);

        if (task == null) {
            return "Task not found";
        }

        return deadlineRadarService.getUrgency(task);
    }

    // Update task
    @PutMapping("/{id}")
    public Task updateTask(@PathVariable int id,
                           @RequestBody Task updatedTask) {

        Task task = taskRepository.findById(id).orElse(null);

        if (task == null) {
            return null;
        }

        task.setTitle(updatedTask.getTitle());
        task.setDescription(updatedTask.getDescription());
        task.setSubject(updatedTask.getSubject());
        task.setDeadline(updatedTask.getDeadline());
        task.setPriority(updatedTask.getPriority());
        task.setStatus(updatedTask.getStatus());

        return taskRepository.save(task);
    }

    // Complete task
    @PutMapping("/{id}/complete")
    public Task completeTask(@PathVariable int id) {

        Task task = taskRepository.findById(id).orElse(null);

        if (task == null) {
            return null;
        }

        task.setStatus("COMPLETED");

        return taskRepository.save(task);
    }

    // Delete task
    @DeleteMapping("/{id}")
    public String deleteTask(@PathVariable int id) {

        if (!taskRepository.existsById(id)) {
            return "Task not found";
        }

        taskRepository.deleteById(id);

        return "Task deleted successfully";
    }
}