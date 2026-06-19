package com.smartschedule.controller;

import com.smartschedule.dto.AuthResponse;
import com.smartschedule.dto.LoginRequest;
import com.smartschedule.dto.ProfileUpdateRequest;
import com.smartschedule.dto.RegisterRequest;
import com.smartschedule.entity.User;
import com.smartschedule.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/profile")
    public ResponseEntity<User> getProfile(Principal principal) {
        User user = authService.getProfile(principal.getName());
        // Nullify password hash before returning for security
        user.setPasswordHash(null);
        return ResponseEntity.ok(user);
    }

    @PutMapping("/profile")
    public ResponseEntity<User> updateProfile(Principal principal, @Valid @RequestBody ProfileUpdateRequest request) {
        User user = authService.updateProfile(principal.getName(), request);
        user.setPasswordHash(null);
        return ResponseEntity.ok(user);
    }
}
