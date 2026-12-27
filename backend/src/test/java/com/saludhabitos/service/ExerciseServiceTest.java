package com.saludhabitos.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import com.saludhabitos.domain.ExerciseSession;
import com.saludhabitos.domain.StrengthExercise;
import com.saludhabitos.domain.UserAccount;
import com.saludhabitos.repository.ExerciseSessionRepository;
import com.saludhabitos.repository.UserAccountRepository;
import com.saludhabitos.service.ExerciseService.SessionInput;
import com.saludhabitos.service.ExerciseService.StrengthInput;

@ExtendWith(MockitoExtension.class)
class ExerciseServiceTest {
    @Mock ExerciseSessionRepository sessions;
    @Mock UserAccountRepository users;
    @InjectMocks ExerciseService service;

    private final LocalDate date = LocalDate.of(2026, 12, 15);

    private UserAccount user() {
        UserAccount u = new UserAccount("T", "p@example.com", "h");
        ReflectionTestUtils.setField(u, "id", 1L);
        when(users.findByEmail("p@example.com")).thenReturn(Optional.of(u));
        return u;
    }

    private void assertBadRequest(SessionInput in) {
        var ex = assertThrows(ResponseStatusException.class, () -> service.create("p@example.com", in));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(sessions, never()).save(any());
    }

    @Test
    void strengthSessionWithoutExercisesIsRejected() {
        assertBadRequest(new SessionInput(date, "PESAS", "Pierna", null, "ALTA", null, List.of()));
    }

    @Test
    void strengthExerciseWithoutSetsOrRepsIsRejected() {
        assertBadRequest(new SessionInput(date, "PESAS", "Pecho", null, "MEDIA", null,
                List.of(new StrengthInput("Press", 0, 10, BigDecimal.TEN))));
        assertBadRequest(new SessionInput(date, "PESAS", "Pecho", null, "MEDIA", null,
                List.of(new StrengthInput("Press", 3, null, BigDecimal.TEN))));
    }

    @Test
    void strengthWeightOutOfRangeOrNullExerciseIsRejected() {
        for (String weight : List.of("-1", "10000")) {
            assertBadRequest(new SessionInput(date, "PESAS", "Pecho", null, "MEDIA", null,
                    List.of(new StrengthInput("Press", 3, 10, new BigDecimal(weight)))));
        }
        assertBadRequest(new SessionInput(date, "PESAS", "Pecho", null, "MEDIA", null,
                java.util.Collections.singletonList(null)));
    }

    @Test
    void cardioNeedsDurationAndRejectsStrengthBlock() {
        assertBadRequest(new SessionInput(date, "CARDIO", "Correr", null, "BAJA", null, null));
        assertBadRequest(new SessionInput(date, "CARDIO", "Correr", 30, "BAJA", null,
                List.of(new StrengthInput("Press", 3, 10, BigDecimal.TEN))));
    }

    @Test
    void validStrengthSessionIsSavedWithItsExercises() {
        user();
        when(sessions.save(any(ExerciseSession.class))).thenAnswer(i -> i.getArgument(0));
        ExerciseSession s = service.create("p@example.com", new SessionInput(date, "PESAS", "Pierna", null, "ALTA",
                null, List.of(new StrengthInput("Sentadilla", 4, 8, new BigDecimal("60")))));
        assertEquals(1, s.getStrengthExercises().size());
        assertEquals(4, s.getStrengthExercises().get(0).getSets());
    }

    @Test
    void updateReplacesFieldsAndStrengthDetail() {
        UserAccount u = user();
        ExerciseSession existing = new ExerciseSession(u, date, "PESAS", "Pierna", null, "ALTA", null);
        existing.addStrength(new com.saludhabitos.domain.StrengthExercise(existing, "Sentadilla", 4, 8, new BigDecimal("60")));
        when(sessions.findByIdAndUserId(5L, 1L)).thenReturn(Optional.of(existing));
        when(sessions.save(any(ExerciseSession.class))).thenAnswer(i -> i.getArgument(0));

        ExerciseSession s = service.update("p@example.com", 5L, new SessionInput(date, "PESAS", "Pierna", null, "MEDIA",
                "Más liviano", List.of(new StrengthInput("Prensa", 3, 12, new BigDecimal("80")))));

        assertEquals("MEDIA", s.getIntensity());
        assertEquals(1, s.getStrengthExercises().size());
        assertEquals("Prensa", s.getStrengthExercises().get(0).getExerciseName());
    }

    @Test
    void updateWithInvalidStrengthIsRejectedAndSomeoneElsesSessionIsNotFound() {
        assertBadRequest(new SessionInput(date, "PESAS", "Pierna", null, "ALTA", null, List.of()));
        user();
        when(sessions.findByIdAndUserId(5L, 1L)).thenReturn(Optional.empty());
        var ex = assertThrows(ResponseStatusException.class, () -> service.update("p@example.com", 5L,
                new SessionInput(date, "CARDIO", "Correr", 30, "BAJA", null, null)));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void deletingSomeoneElsesSessionIsNotFound() {
        user();
        when(sessions.findByIdAndUserId(9L, 1L)).thenReturn(Optional.empty());
        var ex = assertThrows(ResponseStatusException.class, () -> service.delete("p@example.com", 9L));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void strengthExerciseCanBeCreatedListedUpdatedAndDeletedWithinOwnedSession() {
        UserAccount u = user();
        ExerciseSession session = new ExerciseSession(u, date, "PESAS", "Pierna", null, "ALTA", null);
        ReflectionTestUtils.setField(session, "id", 7L);
        when(sessions.findByIdAndUserId(7L, 1L)).thenReturn(Optional.of(session));
        when(sessions.save(any(ExerciseSession.class))).thenAnswer(i -> i.getArgument(0));

        StrengthExercise created = service.createStrength("p@example.com", 7L,
                new StrengthInput("Sentadilla", 4, 8, new BigDecimal("60")));
        ReflectionTestUtils.setField(created, "id", 11L);
        assertEquals(List.of(created), service.listStrength("p@example.com", 7L));

        StrengthExercise updated = service.updateStrength("p@example.com", 7L, 11L,
                new StrengthInput("Prensa", 3, 12, new BigDecimal("80")));
        assertEquals("Prensa", updated.getExerciseName());
        assertEquals(3, updated.getSets());

        service.deleteStrength("p@example.com", 7L, 11L);
        assertEquals(List.of(), session.getStrengthExercises());
    }

    @Test
    void strengthExerciseCannotBeAccessedThroughAnotherUsersSession() {
        user();
        when(sessions.findByIdAndUserId(7L, 1L)).thenReturn(Optional.empty());

        var ex = assertThrows(ResponseStatusException.class, () -> service.listStrength("p@example.com", 7L));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void strengthExerciseValidationReturnsBadRequest() {
        var ex = assertThrows(ResponseStatusException.class, () -> service.createStrength("p@example.com", 7L,
                new StrengthInput("Sentadilla", 0, 8, new BigDecimal("60"))));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(sessions, never()).save(any());
    }
}
