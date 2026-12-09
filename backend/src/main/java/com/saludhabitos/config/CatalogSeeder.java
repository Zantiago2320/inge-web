package com.saludhabitos.config;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.saludhabitos.domain.FoodOption;
import com.saludhabitos.repository.FoodOptionRepository;

@Configuration
public class CatalogSeeder {
    @Bean
    CommandLineRunner seedFoodCatalog(FoodOptionRepository foods) {
        return args -> {
            if (foods.count() > 0) return;
            foods.saveAll(List.of(
                    new FoodOption("Proteína", "Huevo", "Una opción versátil para distintas comidas."),
                    new FoodOption("Proteína", "Yogur natural", "Acompáñalo con fruta o avena."),
                    new FoodOption("Verdura", "Espinaca", "Fresca o cocida, según prefieras."),
                    new FoodOption("Verdura", "Zanahoria", "Puede incorporarse cruda o cocida."),
                    new FoodOption("Fruta", "Pera", "Fruta práctica para una colación."),
                    new FoodOption("Fruta", "Plátano", "Combina bien con yogur o avena."),
                    new FoodOption("Cereales", "Avena", "Aporta fibra y combina con fruta."),
                    new FoodOption("Legumbres", "Lentejas", "Puedes sumar lentejas a sopas o ensaladas."),
                    new FoodOption("Fibra", "Avena", "Una alternativa sencilla para sumar fibra."),
                    new FoodOption("Fibra", "Pera", "La fruta entera aporta fibra."),
                    new FoodOption("Fibra", "Lentejas", "Las legumbres son una fuente de fibra.")
            ));
        };
    }
}