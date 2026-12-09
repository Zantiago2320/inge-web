package com.saludhabitos.domain;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "daily_entries", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "entry_date"}))
public class DailyEntry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserAccount user;

    @Column(name = "entry_date", nullable = false)
    private LocalDate entryDate;

    @Column(name = "sleep_hours", nullable = false)
    private Double sleepHours;

    @Column(name = "water_glasses", nullable = false)
    private Integer waterGlasses;

    @Column(length = 30)
    private String mood;

    @Column(length = 1000)
    private String notes;

    protected DailyEntry() {}

    public DailyEntry(UserAccount user, LocalDate entryDate, Double sleepHours, Integer waterGlasses, String mood, String notes) {
        this.user = user;
        this.entryDate = entryDate;
        this.sleepHours = sleepHours;
        this.waterGlasses = waterGlasses;
        this.mood = mood;
        this.notes = notes;
    }

    public Long getId() { return id; }
    public Long getUserId() { return user.getId(); }
    public LocalDate getEntryDate() { return entryDate; }
    public Double getSleepHours() { return sleepHours; }
    public Integer getWaterGlasses() { return waterGlasses; }
    public String getMood() { return mood; }
    public String getNotes() { return notes; }
}