package com.saludhabitos.config;

import java.time.Clock;
import java.time.ZoneId;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ClockConfig {
    // "Hoy" se calcula en esta zona: con UTC, desde las 7 p.m. en Colombia el servidor ya estaría en "mañana".
    @Bean
    Clock clock(@Value("${app.time-zone:America/Bogota}") String zone) { return Clock.system(ZoneId.of(zone)); }
}
