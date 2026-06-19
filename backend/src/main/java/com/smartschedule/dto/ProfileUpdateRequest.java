package com.smartschedule.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalTime;

@Data
public class ProfileUpdateRequest {

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotNull(message = "Wake up time is required")
    private LocalTime wakeUpTime;

    @NotNull(message = "Sleep time is required")
    private LocalTime sleepTime;
}
