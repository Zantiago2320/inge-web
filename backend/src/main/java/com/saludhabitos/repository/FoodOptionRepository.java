package com.saludhabitos.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.saludhabitos.domain.FoodOption;

public interface FoodOptionRepository extends JpaRepository<FoodOption, Long> {
    List<FoodOption> findAllByOrderByFoodGroupAscNameAsc();
}