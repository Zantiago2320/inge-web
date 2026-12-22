package com.saludhabitos.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import com.saludhabitos.domain.DailyEntry;
import com.saludhabitos.domain.UserAccount;
import com.saludhabitos.repository.DailyEntryRepository;
import com.saludhabitos.repository.ExerciseSessionRepository;
import com.saludhabitos.repository.FoodOptionRepository;
import com.saludhabitos.repository.UserAccountRepository;

@ExtendWith(MockitoExtension.class)
class InsightsServiceTest {
    @Mock DailyEntryRepository entries;
    @Mock ExerciseSessionRepository sessions;
    @Mock FoodOptionRepository foods;
    @Mock UserAccountRepository users;

    private final LocalDate today = LocalDate.of(2026, 12, 15);
    private InsightsService service;

    @BeforeEach
    void setUp() {
        Clock clock = Clock.fixed(Instant.parse("2026-12-15T12:00:00Z"), ZoneOffset.UTC);
        service = new InsightsService(entries, sessions, foods, users, new WellnessRulesService(), clock);
        UserAccount u = new UserAccount("T", "p@example.com", "h");
        ReflectionTestUtils.setField(u, "id", 1L);
        lenient().when(users.findByEmail("p@example.com")).thenReturn(Optional.of(u));
        lenient().when(sessions.findAllByUserIdOrderBySessionDateDesc(1L)).thenReturn(List.of());
        lenient().when(foods.findAllByOrderByFoodGroupAscNameAsc()).thenReturn(List.of());
    }

    private DailyEntry entry(int daysAgo, double sleep, int water) {
        return new DailyEntry(null, today.minusDays(daysAgo), sleep, water, null, null);
    }

    @Test
    void weekSummaryIgnoresOlderEntriesButMonthIncludesThem() {
        when(entries.findAllByUserIdOrderByEntryDateDesc(1L))
                .thenReturn(List.of(entry(0, 8, 6), entry(1, 6, 4), entry(20, 9, 8)));
        var week = service.summary("p@example.com", "WEEK");
        assertEquals(2, week.daysLogged());
        assertEquals(7.0, week.avgSleepHours());
        assertEquals(5.0, week.avgWaterGlasses());
        assertEquals(today.minusDays(6), week.from());
        assertEquals(3, service.summary("p@example.com", "month").daysLogged());
    }

    @Test
    void todayUsesTheConfiguredZoneInTheEvening() {
        // 9 p.m. del 15 en Bogotá = 2 a.m. del 16 en UTC: el registro del 15 debe seguir siendo "hoy".
        Clock evening = Clock.fixed(Instant.parse("2026-12-16T02:00:00Z"), ZoneId.of("America/Bogota"));
        service = new InsightsService(entries, sessions, foods, users, new WellnessRulesService(), evening);
        when(entries.findAllByUserIdOrderByEntryDateDesc(1L)).thenReturn(List.of(entry(0, 5, 3)));
        var s = service.suggestions("p@example.com", null);
        assertEquals(today, s.date());
        assertEquals(true, s.sleepAlert());
    }

    @Test
    void emptySummaryHasNullAveragesAndInvalidPeriodIsRejected() {
        when(entries.findAllByUserIdOrderByEntryDateDesc(1L)).thenReturn(List.of());
        assertEquals(null, service.summary("p@example.com", "WEEK").avgSleepHours());
        var ex = assertThrows(ResponseStatusException.class, () -> service.summary("p@example.com", "YEAR"));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void suggestionsFlagShortSleepAndListAllGroupsWhenNoFoodsLogged() {
        when(entries.findAllByUserIdOrderByEntryDateDesc(1L)).thenReturn(List.of(entry(0, 5, 3)));
        var s = service.suggestions("p@example.com", null);
        assertEquals(true, s.sleepAlert());
        assertEquals(6, s.missingGroups().size());
    }
}
