package com.smartschedule.service;

import com.smartschedule.entity.Notification;
import com.smartschedule.entity.NotificationType;
import com.smartschedule.entity.User;
import com.smartschedule.repository.NotificationRepository;
import com.smartschedule.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    public List<Notification> getAllNotifications(String email) {
        return notificationRepository.findAllByUserEmailOrderByCreatedAtDesc(email);
    }

    public List<Notification> getUnreadNotifications(String email) {
        return notificationRepository.findAllByUserEmailAndIsReadFalseOrderByCreatedAtDesc(email);
    }

    @Transactional
    public Notification markAsRead(String email, Long id) {
        Notification notification = notificationRepository.findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new IllegalArgumentException("Notification not found or not owned by user"));
        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    @Transactional
    public Notification createNotification(String email, String title, String message, NotificationType type) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .scheduledTime(LocalDateTime.now())
                .isRead(false)
                .build();

        return notificationRepository.save(notification);
    }
}
