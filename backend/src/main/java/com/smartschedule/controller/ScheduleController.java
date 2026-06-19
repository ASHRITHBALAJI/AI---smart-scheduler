package com.smartschedule.controller;

import com.smartschedule.entity.Schedule;
import com.smartschedule.entity.ScheduleItem;
import com.smartschedule.service.ScheduleService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDate;
import java.util.Optional;

@RestController
@RequestMapping("/api/schedules")
public class ScheduleController {

    private final ScheduleService scheduleService;

    public ScheduleController(ScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    @GetMapping("/today")
    public ResponseEntity<Schedule> getTodaySchedule(Principal principal) {
        return getScheduleByDate(principal, LocalDate.now());
    }

    @GetMapping
    public ResponseEntity<Schedule> getScheduleByDate(
            Principal principal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        Optional<Schedule> schedule = scheduleService.getScheduleByDate(principal.getName(), targetDate);

        if (schedule.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        // Clean up entity cycle references before returning JSON
        Schedule res = schedule.get();
        res.setUser(null);
        res.getItems().forEach(item -> {
            item.setSchedule(null);
            if (item.getTask() != null) {
                item.getTask().setUser(null);
            }
        });

        return ResponseEntity.ok(res);
    }

    @PostMapping("/generate")
    public ResponseEntity<Schedule> generateSchedule(
            Principal principal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        Schedule schedule = scheduleService.generateSchedule(principal.getName(), targetDate);

        // Prevent cyclic reference recursion
        schedule.setUser(null);
        schedule.getItems().forEach(item -> {
            item.setSchedule(null);
            if (item.getTask() != null) {
                item.getTask().setUser(null);
            }
        });

        return ResponseEntity.ok(schedule);
    }

    @PutMapping("/items/{itemId}/complete")
    public ResponseEntity<ScheduleItem> toggleItemCompletion(
            Principal principal,
            @PathVariable Long itemId
    ) {
        ScheduleItem item = scheduleService.toggleItemCompletion(principal.getName(), itemId);
        item.setSchedule(null);
        if (item.getTask() != null) {
            item.getTask().setUser(null);
        }
        return ResponseEntity.ok(item);
    }

    @PostMapping("/reschedule")
    public ResponseEntity<Schedule> smartReschedule(
            Principal principal,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam String currentTime
    ) {
        Schedule schedule = scheduleService.smartReschedule(principal.getName(), date, currentTime);

        // Prevent cyclic references
        schedule.setUser(null);
        schedule.getItems().forEach(item -> {
            item.setSchedule(null);
            if (item.getTask() != null) {
                item.getTask().setUser(null);
            }
        });

        return ResponseEntity.ok(schedule);
    }
}
