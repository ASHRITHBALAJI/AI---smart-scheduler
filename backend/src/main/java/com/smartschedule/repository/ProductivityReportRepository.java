package com.smartschedule.repository;

import com.smartschedule.entity.ProductivityReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductivityReportRepository extends JpaRepository<ProductivityReport, Long> {
    Optional<ProductivityReport> findByUserEmailAndDate(String email, LocalDate date);
    List<ProductivityReport> findAllByUserEmailAndDateBetweenOrderByDateAsc(String email, LocalDate start, LocalDate end);
}
