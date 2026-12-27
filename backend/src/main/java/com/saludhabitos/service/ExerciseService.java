package com.saludhabitos.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.saludhabitos.domain.ExerciseSession;
import com.saludhabitos.domain.StrengthExercise;
import com.saludhabitos.domain.UserAccount;
import com.saludhabitos.repository.ExerciseSessionRepository;
import com.saludhabitos.repository.UserAccountRepository;

@Service
public class ExerciseService {
    static final Set<String> TYPES = Set.of("PESAS", "CARDIO", "YOGA_PILATES");
    static final Set<String> INTENSITIES = Set.of("BAJA", "MEDIA", "ALTA");

    // Límite de la columna weight_kg DECIMAL(6,2): sin este control, un peso mayor termina en error 500.
    static final BigDecimal MAX_WEIGHT = new BigDecimal("9999.99");

    private final ExerciseSessionRepository sessions;
    private final UserAccountRepository users;

    public ExerciseService(ExerciseSessionRepository sessions, UserAccountRepository users) {
        this.sessions = sessions;
        this.users = users;
    }

    public record StrengthInput(String name, Integer sets, Integer repetitions, BigDecimal weightKg) {}
    public record SessionInput(LocalDate date, String type, String name, Integer minutes, String intensity,
                               String notes, List<StrengthInput> strength) {}

    @Transactional(readOnly = true)
    public List<ExerciseSession> list(String email) {
        return sessions.findAllByUserIdOrderBySessionDateDesc(user(email).getId());
    }

    @Transactional
    public ExerciseSession create(String email, SessionInput in) {
        validate(in);
        ExerciseSession session = new ExerciseSession(user(email), in.date(), in.type(), in.name().trim(),
                in.minutes(), in.intensity(), in.notes());
        addStrength(session, in);
        return sessions.save(session);
    }

    @Transactional
    public ExerciseSession update(String email, Long id, SessionInput in) {
        validate(in);
        ExerciseSession session = sessions.findByIdAndUserId(id, user(email).getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        session.update(in.date(), in.type(), in.name().trim(), in.minutes(), in.intensity(), in.notes());
        addStrength(session, in);
        return sessions.save(session);
    }

    @Transactional
    public void delete(String email, Long id) {
        // findByIdAndUserId: una sesión ajena se ve igual que una inexistente (404).
        ExerciseSession session = sessions.findByIdAndUserId(id, user(email).getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        sessions.delete(session);
    }

    @Transactional(readOnly = true)
    public List<StrengthExercise> listStrength(String email, Long sessionId) {
        return strengthSession(email, sessionId).getStrengthExercises();
    }

    @Transactional
    public StrengthExercise createStrength(String email, Long sessionId, StrengthInput input) {
        validateStrength(input);
        ExerciseSession session = strengthSession(email, sessionId);
        StrengthExercise exercise = new StrengthExercise(session, input.name().trim(), input.sets(),
                input.repetitions(), input.weightKg());
        session.addStrength(exercise);
        sessions.save(session);
        return exercise;
    }

    @Transactional
    public StrengthExercise updateStrength(String email, Long sessionId, Long strengthId, StrengthInput input) {
        validateStrength(input);
        ExerciseSession session = strengthSession(email, sessionId);
        StrengthExercise exercise = strengthExercise(session, strengthId);
        exercise.update(input.name().trim(), input.sets(), input.repetitions(), input.weightKg());
        sessions.save(session);
        return exercise;
    }

    @Transactional
    public void deleteStrength(String email, Long sessionId, Long strengthId) {
        ExerciseSession session = strengthSession(email, sessionId);
        StrengthExercise exercise = strengthExercise(session, strengthId);
        session.getStrengthExercises().remove(exercise);
        sessions.save(session);
    }

    private void addStrength(ExerciseSession session, SessionInput in) {
        if (in.strength() == null) return;
        in.strength().forEach(s -> session.addStrength(
                new StrengthExercise(session, s.name().trim(), s.sets(), s.repetitions(), s.weightKg())));
    }

    private ExerciseSession strengthSession(String email, Long sessionId) {
        ExerciseSession session = sessions.findByIdAndUserId(sessionId, user(email).getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!ExerciseSession.STRENGTH.equals(session.getActivityType())) {
            throw bad("Los ejercicios de fuerza solo pertenecen a sesiones de pesas");
        }
        return session;
    }

    private StrengthExercise strengthExercise(ExerciseSession session, Long strengthId) {
        return session.getStrengthExercises().stream()
                .filter(exercise -> exercise.getId().equals(strengthId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private void validateStrength(StrengthInput input) {
        if (input == null || input.name() == null || input.name().isBlank() || input.name().length() > 120
                || input.sets() == null || input.sets() < 1
                || input.repetitions() == null || input.repetitions() < 1
                || input.weightKg() == null || input.weightKg().signum() < 0
                || input.weightKg().compareTo(MAX_WEIGHT) > 0) {
            throw bad("Cada ejercicio requiere nombre, series >= 1, repeticiones >= 1 y peso entre 0 y 9999.99");
        }
    }

    private void validate(SessionInput in) {
        if (in.date() == null || in.name() == null || in.name().isBlank()
                || !TYPES.contains(in.type()) || !INTENSITIES.contains(in.intensity())) {
            throw bad("Fecha, nombre, tipo e intensidad son obligatorios y deben ser válidos");
        }
        List<StrengthInput> strength = in.strength() == null ? List.of() : in.strength();
        if (ExerciseSession.STRENGTH.equals(in.type())) {
            if (strength.isEmpty()) throw bad("Las sesiones de pesas requieren al menos un ejercicio de fuerza");
            for (StrengthInput s : strength) {
                if (s == null || s.name() == null || s.name().isBlank() || s.sets() == null || s.sets() < 1
                        || s.repetitions() == null || s.repetitions() < 1
                        || s.weightKg() == null || s.weightKg().signum() < 0
                        || s.weightKg().compareTo(MAX_WEIGHT) > 0) {
                    throw bad("Cada ejercicio de fuerza requiere nombre, series >= 1, repeticiones >= 1 y peso entre 0 y 9999.99");
                }
            }
        } else {
            if (!strength.isEmpty()) throw bad("Solo las sesiones de pesas llevan ejercicios de fuerza");
            if (in.minutes() == null || in.minutes() < 1) throw bad("La duración en minutos es obligatoria");
        }
    }

    private ResponseStatusException bad(String msg) { return new ResponseStatusException(HttpStatus.BAD_REQUEST, msg); }

    private UserAccount user(String email) {
        return users.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
}
