package com.sspas.backend.controllers;

import java.util.List;
import java.util.Optional;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.sspas.backend.models.Task;
import com.sspas.backend.models.User;
import com.sspas.backend.payload.request.TaskRequest;
import com.sspas.backend.payload.response.MessageResponse;
import com.sspas.backend.repository.TaskRepository;
import com.sspas.backend.repository.UserRepository;
import com.sspas.backend.security.services.UserDetailsImpl;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    @Autowired
    TaskRepository taskRepository;

    @Autowired
    UserRepository userRepository;

    private User getCurrentUser() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userDetails.getId()).orElseThrow(() -> new RuntimeException("Error: User is not found."));
    }

    @GetMapping
    public ResponseEntity<List<Task>> getAllTasks() {
        User user = getCurrentUser();
        List<Task> tasks = taskRepository.findByUserId(user.getId());
        return ResponseEntity.ok(tasks);
    }

    @PostMapping
    public ResponseEntity<?> createTask(@Valid @RequestBody TaskRequest taskRequest) {
        User user = getCurrentUser();
        Task task = new Task(taskRequest.getTitle(), taskRequest.getDescription(), taskRequest.getDueDate(), user);
        taskRepository.save(task);
        return ResponseEntity.ok(task);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateTask(@PathVariable Long id, @Valid @RequestBody TaskRequest taskRequest) {
        User user = getCurrentUser();
        Optional<Task> taskData = taskRepository.findById(id);

        if (taskData.isPresent() && taskData.get().getUser().getId().equals(user.getId())) {
            Task _task = taskData.get();
            _task.setTitle(taskRequest.getTitle());
            _task.setDescription(taskRequest.getDescription());
            _task.setDueDate(taskRequest.getDueDate());
            _task.setCompleted(taskRequest.isCompleted());
            return ResponseEntity.ok(taskRepository.save(_task));
        } else {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Task not found or not authorized."));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTask(@PathVariable Long id) {
        User user = getCurrentUser();
        Optional<Task> taskData = taskRepository.findById(id);

        if (taskData.isPresent() && taskData.get().getUser().getId().equals(user.getId())) {
            taskRepository.deleteById(id);
            return ResponseEntity.ok(new MessageResponse("Task deleted successfully."));
        } else {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Task not found or not authorized."));
        }
    }
}
