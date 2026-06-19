package com.smartschedule.repository;

import com.smartschedule.entity.ScheduleItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ScheduleItemRepository extends JpaRepository<ScheduleItem, Long> {
    Optional<ScheduleItem> findByIdAndScheduleUserEmail(Long id, String email);
}
