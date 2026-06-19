package com.smartschedule.repository;

import com.smartschedule.entity.AIRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AIRecommendationRepository extends JpaRepository<AIRecommendation, Long> {
    List<AIRecommendation> findAllByUserEmailOrderByCreatedAtDesc(String email);
}
