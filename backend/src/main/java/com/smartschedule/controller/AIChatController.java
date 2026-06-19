package com.smartschedule.controller;

import com.smartschedule.dto.ChatMessageRequest;
import com.smartschedule.service.AIChatService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AIChatController {

    private final AIChatService aiChatService;

    public AIChatController(AIChatService aiChatService) {
        this.aiChatService = aiChatService;
    }

    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> chatWithCoach(
            Principal principal,
            @Valid @RequestBody ChatMessageRequest request
    ) {
        String responseText = aiChatService.getAICoachResponse(principal.getName(), request.getMessage());
        return ResponseEntity.ok(Map.of("response", responseText));
    }
}
