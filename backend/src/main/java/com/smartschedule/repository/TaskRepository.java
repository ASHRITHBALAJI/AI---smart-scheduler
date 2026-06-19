package com.smartschedule.repository;

import com.smartschedule.entity.Task;
import com.smartschedule.entity.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findAllByUserEmail(String email);
    List<Task> findAllByUserEmailAndStatus(String email, TaskStatus status);
    Optional<Task> findByIdAndUserEmail(Long id, String email);
}
