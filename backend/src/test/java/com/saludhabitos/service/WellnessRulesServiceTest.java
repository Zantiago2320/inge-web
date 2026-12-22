package com.saludhabitos.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.junit.jupiter.api.Test;

import com.saludhabitos.domain.DailyEntry;
import com.saludhabitos.domain.ExerciseSession;
import com.saludhabitos.domain.FoodOption;

class WellnessRulesServiceTest {
    private final WellnessRulesService rules = new WellnessRulesService();
    private final LocalDate today = LocalDate.of(2026, 12, 15);

    private DailyEntry sleep(int daysAgo, double hours) {
        return new DailyEntry(null, today.minusDays(daysAgo), hours, 6, null, null);
    }

    private ExerciseSession session(int daysAgo, String intensity) {
        return new ExerciseSession(null, today.minusDays(daysAgo), "CARDIO", "Correr", 30, intensity, null);
    }

    @Test
    void alertsWhenSleepBelowSixHours() {
        assertTrue(rules.sleepAlert(5.5));
        assertFalse(rules.sleepAlert(6));
    }

    @Test
    void streakCountsConsecutiveHealthyNightsAndStopsAtGap() {
        var entries = List.of(sleep(0, 8), sleep(1, 7), sleep(2, 9), sleep(4, 8));
        assertEquals(3, rules.streak(entries, today));
    }

    @Test
    void streakStartsYesterdayWhenTodayHasNoEntryAndBadNightBreaksIt() {
        assertEquals(2, rules.streak(List.of(sleep(1, 8), sleep(2, 7.5)), today));
        assertEquals(0, rules.streak(List.of(sleep(0, 5), sleep(1, 8)), today));
    }

    @Test
    void suggestsFoodsOnlyForMissingGroups() {
        var catalog = List.of(new FoodOption("Fruta", "Pera", null), new FoodOption("Verdura", "Espinaca", null));
        Map<String, List<String>> result = rules.foodSuggestions(Set.of("Proteína", "Cereales", "Legumbres", "Fibra", "Fruta"), catalog);
        assertEquals(List.of("Verdura"), List.copyOf(result.keySet()));
        assertEquals(List.of("Espinaca"), result.get("Verdura"));
    }

    @Test
    void recommendsRestAfterTwoConsecutiveHighIntensityDays() {
        assertTrue(rules.needsActiveRest(List.of(session(0, "ALTA"), session(1, "ALTA")), today));
        assertTrue(rules.needsActiveRest(List.of(session(1, "ALTA"), session(2, "ALTA")), today));
    }

    @Test
    void noRestRecommendationWhenNotConsecutiveOrNotHigh() {
        assertFalse(rules.needsActiveRest(List.of(session(0, "ALTA"), session(2, "ALTA")), today));
        assertFalse(rules.needsActiveRest(List.of(session(0, "ALTA"), session(1, "MEDIA")), today));
        assertFalse(rules.needsActiveRest(List.of(session(3, "ALTA"), session(4, "ALTA")), today));
    }
}
