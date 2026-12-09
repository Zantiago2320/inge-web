package com.saludhabitos.repository;

import com.saludhabitos.domain.FoodOption;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FoodOptionRepository extends JpaRepository<FoodOption, Long> {
    List<FoodOption> findAllByOrderByFoodGroupAscNameAsc();
}