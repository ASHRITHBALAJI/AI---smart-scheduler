package com.smartschedule.repository;

import com.smartschedule.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findAllByUserEmailOrderByCreatedAtDesc(String email);
    List<Notification> findAllByUserEmailAndIsReadFalseOrderByCreatedAtDesc(String email);
    Optional<Notification> findByIdAndUserEmail(Long id, String email);
}
