package com.saludhabitos.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "food_options")
public class FoodOption {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "food_group", nullable = false, length = 40)
    private String foodGroup;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 300)
    private String description;

    protected FoodOption() {}

    public FoodOption(String foodGroup, String name, String description) {
        this.foodGroup = foodGroup;
        this.name = name;
        this.description = description;
    }

    public Long getId() { return id; }
    public String getFoodGroup() { return foodGroup; }
    public String getName() { return name; }
    public String getDescription() { return description; }
}