package com.smartschedule.controller;

import com.smartschedule.entity.Notification;
import com.smartschedule.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<List<Notification>> getAllNotifications(Principal principal) {
        List<Notification> notifications = notificationService.getAllNotifications(principal.getName());
        notifications.forEach(n -> n.setUser(null));
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/unread")
    public ResponseEntity<List<Notification>> getUnreadNotifications(Principal principal) {
        List<Notification> notifications = notificationService.getUnreadNotifications(principal.getName());
        notifications.forEach(n -> n.setUser(null));
        return ResponseEntity.ok(notifications);
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Notification> markAsRead(Principal principal, @PathVariable Long id) {
        Notification notification = notificationService.markAsRead(principal.getName(), id);
        notification.setUser(null);
        return ResponseEntity.ok(notification);
    }
}
