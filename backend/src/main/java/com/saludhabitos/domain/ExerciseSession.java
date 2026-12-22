package com.saludhabitos.domain;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "exercise_sessions")
public class ExerciseSession {
    public static final String STRENGTH = "PESAS";
    public static final String HIGH = "ALTA";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserAccount user;

    @Column(name = "session_date", nullable = false)
    private LocalDate sessionDate;

    @Column(name = "activity_type", nullable = false, length = 30)
    private String activityType;

    @Column(name = "activity_name", nullable = false, length = 120)
    private String activityName;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Column(length = 20)
    private String intensity;

    @Column(length = 500)
    private String notes;

    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<StrengthExercise> strengthExercises = new ArrayList<>();

    protected ExerciseSession() {}

    public ExerciseSession(UserAccount user, LocalDate sessionDate, String activityType, String activityName,
                           Integer durationMinutes, String intensity, String notes) {
        this.user = user;
        this.sessionDate = sessionDate;
        this.activityType = activityType;
        this.activityName = activityName;
        this.durationMinutes = durationMinutes;
        this.intensity = intensity;
        this.notes = notes;
    }

    /** Reemplaza los datos de la sesión; el detalle de fuerza se vuelve a cargar con addStrength. */
    public void update(LocalDate sessionDate, String activityType, String activityName,
                       Integer durationMinutes, String intensity, String notes) {
        this.sessionDate = sessionDate;
        this.activityType = activityType;
        this.activityName = activityName;
        this.durationMinutes = durationMinutes;
        this.intensity = intensity;
        this.notes = notes;
        this.strengthExercises.clear();
    }

    public void addStrength(StrengthExercise exercise) { strengthExercises.add(exercise); }

    public Long getId() { return id; }
    public LocalDate getSessionDate() { return sessionDate; }
    public String getActivityType() { return activityType; }
    public String getActivityName() { return activityName; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public String getIntensity() { return intensity; }
    public String getNotes() { return notes; }
    public List<StrengthExercise> getStrengthExercises() { return strengthExercises; }
}
