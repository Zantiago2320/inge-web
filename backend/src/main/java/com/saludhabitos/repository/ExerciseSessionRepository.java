package com.saludhabitos.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.saludhabitos.domain.ExerciseSession;

public interface ExerciseSessionRepository extends JpaRepository<ExerciseSession, Long> {
    List<ExerciseSession> findAllByUserIdOrderBySessionDateDesc(Long userId);
    Optional<ExerciseSession> findByIdAndUserId(Long id, Long userId);
}
