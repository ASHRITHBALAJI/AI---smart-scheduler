package com.smartschedule.controller;

import com.smartschedule.entity.FixedCommitment;
import com.smartschedule.service.FixedCommitmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/commitments")
public class FixedCommitmentController {

    private final FixedCommitmentService fixedCommitmentService;

    public FixedCommitmentController(FixedCommitmentService fixedCommitmentService) {
        this.fixedCommitmentService = fixedCommitmentService;
    }

    @GetMapping
    public ResponseEntity<List<FixedCommitment>> getAllCommitments(Principal principal) {
        List<FixedCommitment> commitments = fixedCommitmentService.getAllCommitments(principal.getName());
        commitments.forEach(c -> c.setUser(null));
        return ResponseEntity.ok(commitments);
    }

    @PostMapping
    public ResponseEntity<FixedCommitment> createCommitment(
            Principal principal,
            @Valid @RequestBody FixedCommitment commitment
    ) {
        FixedCommitment created = fixedCommitmentService.createCommitment(principal.getName(), commitment);
        created.setUser(null);
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<FixedCommitment> updateCommitment(
            Principal principal,
            @PathVariable Long id,
            @Valid @RequestBody FixedCommitment details
    ) {
        FixedCommitment updated = fixedCommitmentService.updateCommitment(principal.getName(), id, details);
        updated.setUser(null);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCommitment(Principal principal, @PathVariable Long id) {
        fixedCommitmentService.deleteCommitment(principal.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
