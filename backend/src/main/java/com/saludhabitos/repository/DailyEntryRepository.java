package com.saludhabitos.repository;

import com.saludhabitos.domain.DailyEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

// @Query explícitas: DailyEntry tiene getUserId() y Spring Data lo toma como atributo "userId",
// que Hibernate no conoce (el atributo real es user.id).
public interface DailyEntryRepository extends JpaRepository<DailyEntry, Long> {
    @Query("select e from DailyEntry e where e.user.id = :userId order by e.entryDate desc")
    List<DailyEntry> findAllByUserIdOrderByEntryDateDesc(@Param("userId") Long userId);

    @Query("select e from DailyEntry e where e.id = :id and e.user.id = :userId")
    Optional<DailyEntry> findByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);

    @Query("select e from DailyEntry e where e.user.id = :userId and e.entryDate = :entryDate")
    Optional<DailyEntry> findByUserIdAndEntryDate(@Param("userId") Long userId, @Param("entryDate") LocalDate entryDate);
}
