package com.smartschedule.repository;

import com.smartschedule.entity.FixedCommitment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface FixedCommitmentRepository extends JpaRepository<FixedCommitment, Long> {
    List<FixedCommitment> findAllByUserEmail(String email);
    List<FixedCommitment> findAllByUserEmailAndStartTimeBetween(String email, LocalDateTime start, LocalDateTime end);
    Optional<FixedCommitment> findByIdAndUserEmail(Long id, String email);
}
