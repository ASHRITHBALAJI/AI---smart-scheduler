package com.smartschedule.controller;

import com.smartschedule.entity.Task;
import com.smartschedule.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public ResponseEntity<List<Task>> getAllTasks(Principal principal) {
        List<Task> tasks = taskService.getAllTasks(principal.getName());
        // Nullify user references to prevent infinite JSON recursion
        tasks.forEach(t -> t.setUser(null));
        return ResponseEntity.ok(tasks);
    }

    @PostMapping
    public ResponseEntity<Task> createTask(Principal principal, @Valid @RequestBody Task task) {
        Task createdTask = taskService.createTask(principal.getName(), task);
        createdTask.setUser(null);
        return ResponseEntity.ok(createdTask);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(
            Principal principal,
            @PathVariable Long id,
            @Valid @RequestBody Task taskDetails
    ) {
        Task updatedTask = taskService.updateTask(principal.getName(), id, taskDetails);
        updatedTask.setUser(null);
        return ResponseEntity.ok(updatedTask);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(Principal principal, @PathVariable Long id) {
        taskService.deleteTask(principal.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
