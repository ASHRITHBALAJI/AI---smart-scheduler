package com.smartschedule.dto;

import lombok.Data;
import java.util.List;

@Data
public class GeminiScheduleResponse {
    private String decisionExplanation;
    private List<GeminiScheduleItem> items;
}
