package com.saludhabitos.service;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.saludhabitos.domain.DailyEntry;
import com.saludhabitos.repository.DailyEntryRepository;
import com.saludhabitos.repository.ExerciseSessionRepository;
import com.saludhabitos.repository.FoodOptionRepository;
import com.saludhabitos.repository.UserAccountRepository;

/** Sugerencias del día y resumen semanal/mensual del usuario autenticado. */
@Service
public class InsightsService {
    private final DailyEntryRepository entries;
    private final ExerciseSessionRepository sessions;
    private final FoodOptionRepository foods;
    private final UserAccountRepository users;
    private final WellnessRulesService rules;
    private final Clock clock;

    public InsightsService(DailyEntryRepository entries, ExerciseSessionRepository sessions,
                           FoodOptionRepository foods, UserAccountRepository users,
                           WellnessRulesService rules, Clock clock) {
        this.entries = entries;
        this.sessions = sessions;
        this.foods = foods;
        this.users = users;
        this.rules = rules;
        this.clock = clock;
    }

    public record Suggestions(LocalDate date, boolean hasEntry, boolean sleepAlert, List<String> missingGroups,
                              Map<String, List<String>> foodSuggestions, boolean activeRestRecommended, int streak) {}
    public record DayPoint(LocalDate date, Double sleepHours, Integer waterGlasses) {}
    public record Summary(String period, LocalDate from, LocalDate to, int daysLogged, Double avgSleepHours,
                          Double avgWaterGlasses, int exerciseSessions, int streak, List<DayPoint> daily) {}

    @Transactional(readOnly = true)
    public Suggestions suggestions(String email, LocalDate date) {
        LocalDate day = date == null ? LocalDate.now(clock) : date;
        Long userId = userId(email);
        List<DailyEntry> all = entries.findAllByUserIdOrderByEntryDateDesc(userId);
        DailyEntry entry = all.stream().filter(e -> e.getEntryDate().equals(day)).findFirst().orElse(null);
        Set<String> consumed = entry == null ? Set.of()
                : entry.getFoods().stream().map(f -> f.getFoodGroup()).collect(Collectors.toSet());
        Map<String, List<String>> suggestions = rules.foodSuggestions(consumed, foods.findAllByOrderByFoodGroupAscNameAsc());
        boolean rest = rules.needsActiveRest(sessions.findAllByUserIdOrderBySessionDateDesc(userId), day);
        return new Suggestions(day, entry != null, entry != null && rules.sleepAlert(entry.getSleepHours()),
                List.copyOf(suggestions.keySet()), suggestions, rest, rules.streak(all, day));
    }

    @Transactional(readOnly = true)
    public Summary summary(String email, String period) {
        String p = period == null ? "WEEK" : period.toUpperCase();
        if (!p.equals("WEEK") && !p.equals("MONTH")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "period debe ser WEEK o MONTH");
        }
        LocalDate to = LocalDate.now(clock);
        LocalDate from = to.minusDays(p.equals("WEEK") ? 6 : 29);
        Long userId = userId(email);
        List<DailyEntry> all = entries.findAllByUserIdOrderByEntryDateDesc(userId);
        List<DailyEntry> window = all.stream()
                .filter(e -> !e.getEntryDate().isBefore(from) && !e.getEntryDate().isAfter(to))
                .sorted((a, b) -> a.getEntryDate().compareTo(b.getEntryDate())).toList();
        int exercise = (int) sessions.findAllByUserIdOrderBySessionDateDesc(userId).stream()
                .filter(s -> !s.getSessionDate().isBefore(from) && !s.getSessionDate().isAfter(to)).count();
        return new Summary(p, from, to, window.size(),
                avg(window.stream().mapToDouble(DailyEntry::getSleepHours).average().orElse(Double.NaN)),
                avg(window.stream().mapToDouble(DailyEntry::getWaterGlasses).average().orElse(Double.NaN)),
                exercise, rules.streak(all, to),
                window.stream().map(e -> new DayPoint(e.getEntryDate(), e.getSleepHours(), e.getWaterGlasses())).toList());
    }

    private Double avg(double v) { return Double.isNaN(v) ? null : Math.round(v * 10) / 10.0; }

    private Long userId(String email) {
        return users.findByEmail(email).map(u -> u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
}
