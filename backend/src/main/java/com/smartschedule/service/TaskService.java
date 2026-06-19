package com.smartschedule.service;

import com.smartschedule.entity.Task;
import com.smartschedule.entity.User;
import com.smartschedule.repository.TaskRepository;
import com.smartschedule.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    public List<Task> getAllTasks(String email) {
        return taskRepository.findAllByUserEmail(email);
    }

    @Transactional
    public Task createTask(String email, Task task) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        task.setUser(user);
        return taskRepository.save(task);
    }

    @Transactional
    public Task updateTask(String email, Long id, Task taskDetails) {
        Task task = taskRepository.findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new IllegalArgumentException("Task not found or not owned by user"));

        task.setTitle(taskDetails.getTitle());
        task.setDescription(taskDetails.getDescription());
        task.setPriority(taskDetails.getPriority());
        task.setCategory(taskDetails.getCategory());
        task.setStatus(taskDetails.getStatus());
        task.setDeadline(taskDetails.getDeadline());
        task.setEstimatedDuration(taskDetails.getEstimatedDuration());
        task.setActualDuration(taskDetails.getActualDuration());

        return taskRepository.save(task);
    }

    @Transactional
    public void deleteTask(String email, Long id) {
        Task task = taskRepository.findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new IllegalArgumentException("Task not found or not owned by user"));
        taskRepository.delete(task);
    }
}
