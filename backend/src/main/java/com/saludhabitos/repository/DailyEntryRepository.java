package com.saludhabitos.repository;

import com.saludhabitos.domain.DailyEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyEntryRepository extends JpaRepository<DailyEntry, Long> {
    List<DailyEntry> findAllByUserIdOrderByEntryDateDesc(Long userId);
    Optional<DailyEntry> findByIdAndUserId(Long id, Long userId);
    Optional<DailyEntry> findByUserIdAndEntryDate(Long userId, LocalDate entryDate);
}