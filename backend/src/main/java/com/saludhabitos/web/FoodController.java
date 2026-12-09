package com.saludhabitos.web;

import com.saludhabitos.repository.FoodOptionRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/foods")
public class FoodController {
    private final FoodOptionRepository foods;

    public FoodController(FoodOptionRepository foods) { this.foods = foods; }

    @GetMapping
    public Object list() { return foods.findAllByOrderByFoodGroupAscNameAsc(); }
}