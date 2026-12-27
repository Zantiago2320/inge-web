package com.saludhabitos.domain;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "strength_exercises", indexes = @Index(name = "idx_strength_exercises_session_id", columnList = "session_id"))
public class StrengthExercise {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "session_id", nullable = false)
    private ExerciseSession session;

    @Column(name = "exercise_name", nullable = false, length = 120)
    private String exerciseName;

    @Column(name = "sets_count", nullable = false)
    private Integer sets;

    @Column(name = "repetitions", nullable = false)
    private Integer repetitions;

    @Column(name = "weight_kg", precision = 6, scale = 2)
    private BigDecimal weightKg;

    protected StrengthExercise() {}

    public StrengthExercise(ExerciseSession session, String exerciseName, Integer sets, Integer repetitions,
                            BigDecimal weightKg) {
        this.session = session;
        this.exerciseName = exerciseName;
        this.sets = sets;
        this.repetitions = repetitions;
        this.weightKg = weightKg;
    }

    public void update(String exerciseName, Integer sets, Integer repetitions, BigDecimal weightKg) {
        this.exerciseName = exerciseName;
        this.sets = sets;
        this.repetitions = repetitions;
        this.weightKg = weightKg;
    }

    public Long getId() { return id; }
    public String getExerciseName() { return exerciseName; }
    public Integer getSets() { return sets; }
    public Integer getRepetitions() { return repetitions; }
    public BigDecimal getWeightKg() { return weightKg; }
}
