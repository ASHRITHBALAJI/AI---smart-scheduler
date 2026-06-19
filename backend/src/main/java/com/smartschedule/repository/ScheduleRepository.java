package com.smartschedule.repository;

import com.smartschedule.entity.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    Optional<Schedule> findByUserEmailAndDate(String email, LocalDate date);
    Optional<Schedule> findByIdAndUserEmail(Long id, String email);
}
