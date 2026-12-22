package com.saludhabitos.service;

import java.time.LocalDate;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.saludhabitos.domain.DailyEntry;
import com.saludhabitos.domain.ExerciseSession;
import com.saludhabitos.domain.FoodOption;

/** Reglas de bienestar: lógica pura (sin base de datos ni reloj) para poder probarla con datos fijos. */
@Service
public class WellnessRulesService {
    public static final List<String> FOOD_GROUPS =
            List.of("Proteína", "Verdura", "Fruta", "Cereales", "Legumbres", "Fibra");
    static final int SUGGESTIONS_PER_GROUP = 3;

    public boolean sleepAlert(double hours) { return hours < 6; }

    public boolean healthySleep(double hours) { return hours >= 7 && hours <= 9; }

    /** Por cada grupo no consumido, hasta 3 alimentos del catálogo (sin repetir nombre). */
    public Map<String, List<String>> foodSuggestions(Set<String> consumedGroups, List<FoodOption> catalog) {
        Map<String, List<String>> result = new LinkedHashMap<>();
        for (String group : FOOD_GROUPS) {
            if (consumedGroups.contains(group)) continue;
            result.put(group, catalog.stream().filter(f -> group.equals(f.getFoodGroup()))
                    .map(FoodOption::getName).distinct().limit(SUGGESTIONS_PER_GROUP).toList());
        }
        return result;
    }

    /** Días consecutivos con 7–9 h de sueño; si hoy aún no hay registro, se cuenta desde ayer. */
    public int streak(Collection<DailyEntry> entries, LocalDate today) {
        Set<LocalDate> good = entries.stream().filter(e -> healthySleep(e.getSleepHours()))
                .map(DailyEntry::getEntryDate).collect(Collectors.toSet());
        boolean loggedToday = entries.stream().anyMatch(e -> e.getEntryDate().equals(today));
        LocalDate day = loggedToday ? today : today.minusDays(1);
        int count = 0;
        while (good.contains(day)) {
            count++;
            day = day.minusDays(1);
        }
        return count;
    }

    /**
     * Descanso activo si la última jornada con ejercicio es de hoy o ayer y tanto ella como el
     * día anterior tuvieron una sesión de intensidad ALTA.
     */
    public boolean needsActiveRest(Collection<ExerciseSession> sessions, LocalDate today) {
        TreeSet<LocalDate> trained = sessions.stream().filter(s -> !s.getSessionDate().isAfter(today))
                .map(ExerciseSession::getSessionDate).collect(Collectors.toCollection(TreeSet::new));
        if (trained.isEmpty()) return false;
        LocalDate last = trained.last();
        if (last.isBefore(today.minusDays(1))) return false;
        Set<LocalDate> high = sessions.stream().filter(s -> ExerciseSession.HIGH.equals(s.getIntensity()))
                .map(ExerciseSession::getSessionDate).collect(Collectors.toSet());
        return high.contains(last) && high.contains(last.minusDays(1));
    }
}
