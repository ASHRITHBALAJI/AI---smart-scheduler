package com.smartschedule.service;

import com.smartschedule.entity.FixedCommitment;
import com.smartschedule.entity.User;
import com.smartschedule.repository.FixedCommitmentRepository;
import com.smartschedule.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FixedCommitmentService {

    private final FixedCommitmentRepository fixedCommitmentRepository;
    private final UserRepository userRepository;

    public FixedCommitmentService(FixedCommitmentRepository fixedCommitmentRepository, UserRepository userRepository) {
        this.fixedCommitmentRepository = fixedCommitmentRepository;
        this.userRepository = userRepository;
    }

    public List<FixedCommitment> getAllCommitments(String email) {
        return fixedCommitmentRepository.findAllByUserEmail(email);
    }

    @Transactional
    public FixedCommitment createCommitment(String email, FixedCommitment commitment) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        commitment.setUser(user);
        return fixedCommitmentRepository.save(commitment);
    }

    @Transactional
    public FixedCommitment updateCommitment(String email, Long id, FixedCommitment details) {
        FixedCommitment commitment = fixedCommitmentRepository.findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new IllegalArgumentException("Commitment not found or not owned by user"));

        commitment.setTitle(details.getTitle());
        commitment.setStartTime(details.getStartTime());
        commitment.setEndTime(details.getEndTime());

        return fixedCommitmentRepository.save(commitment);
    }

    @Transactional
    public void deleteCommitment(String email, Long id) {
        FixedCommitment commitment = fixedCommitmentRepository.findByIdAndUserEmail(id, email)
                .orElseThrow(() -> new IllegalArgumentException("Commitment not found or not owned by user"));
        fixedCommitmentRepository.delete(commitment);
    }
}
