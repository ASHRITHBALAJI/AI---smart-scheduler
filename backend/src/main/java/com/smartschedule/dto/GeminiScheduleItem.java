package com.smartschedule.dto;

import com.smartschedule.entity.ScheduleItemType;
import com.smartschedule.entity.TaskPriority;
import lombok.Data;

@Data
public class GeminiScheduleItem {
    private String title;
    private String description;
    private String startTime; // ISO string
    private String endTime; // ISO string
    private ScheduleItemType type;
    private TaskPriority priority;
    private Long taskId;
}
