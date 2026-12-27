package com.saludhabitos.web;

import java.math.BigDecimal;
import java.security.Principal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.saludhabitos.domain.ExerciseSession;
import com.saludhabitos.domain.StrengthExercise;
import com.saludhabitos.service.ExerciseService;
import com.saludhabitos.service.ExerciseService.SessionInput;
import com.saludhabitos.service.ExerciseService.StrengthInput;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/exercises")
public class ExerciseController {
    private final ExerciseService exercises;

    public ExerciseController(ExerciseService exercises) { this.exercises = exercises; }

    @GetMapping
    public List<ExerciseResponse> list(Principal principal) {
        return exercises.list(principal.getName()).stream().map(ExerciseResponse::from).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExerciseResponse create(@Valid @RequestBody ExerciseRequest r, Principal principal) {
        return ExerciseResponse.from(exercises.create(principal.getName(), toInput(r)));
    }

    @PutMapping("/{id}")
    public ExerciseResponse update(@PathVariable Long id, @Valid @RequestBody ExerciseRequest r, Principal principal) {
        return ExerciseResponse.from(exercises.update(principal.getName(), id, toInput(r)));
    }

    @GetMapping("/{sessionId}/strength")
    public List<StrengthResponse> listStrength(@PathVariable Long sessionId, Principal principal) {
        return exercises.listStrength(principal.getName(), sessionId).stream().map(StrengthResponse::from).toList();
    }

    @PostMapping("/{sessionId}/strength")
    @ResponseStatus(HttpStatus.CREATED)
    public StrengthResponse createStrength(@PathVariable Long sessionId, @Valid @RequestBody StrengthRequest request,
                                           Principal principal) {
        return StrengthResponse.from(exercises.createStrength(principal.getName(), sessionId, toInput(request)));
    }

    @PutMapping("/{sessionId}/strength/{strengthId}")
    public StrengthResponse updateStrength(@PathVariable Long sessionId, @PathVariable Long strengthId,
                                           @Valid @RequestBody StrengthRequest request, Principal principal) {
        return StrengthResponse.from(exercises.updateStrength(principal.getName(), sessionId, strengthId,
                toInput(request)));
    }

    @DeleteMapping("/{sessionId}/strength/{strengthId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStrength(@PathVariable Long sessionId, @PathVariable Long strengthId, Principal principal) {
        exercises.deleteStrength(principal.getName(), sessionId, strengthId);
    }

    private static SessionInput toInput(ExerciseRequest r) {
        List<StrengthInput> strength = r.strengthExercises() == null ? List.of()
                : r.strengthExercises().stream()
                        .map(s -> new StrengthInput(s.exerciseName(), s.sets(), s.repetitions(), s.weightKg())).toList();
        return new SessionInput(r.sessionDate(), r.activityType(), r.activityName(), r.durationMinutes(),
                r.intensity(), r.notes(), strength);
    }

    private static StrengthInput toInput(StrengthRequest request) {
        return new StrengthInput(request.exerciseName(), request.sets(), request.repetitions(), request.weightKg());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Principal principal) { exercises.delete(principal.getName(), id); }

    // Las reglas de fuerza (series/repeticiones/peso) se validan en ExerciseService.
    public record ExerciseRequest(@NotNull LocalDate sessionDate, @NotBlank String activityType,
                                  @NotBlank @Size(max = 120) String activityName, Integer durationMinutes,
                                  @NotBlank String intensity, @Size(max = 500) String notes,
                                  @Size(max = 30) List<@NotNull @Valid StrengthRequest> strengthExercises) {}
    public record StrengthRequest(@Size(max = 120) String exerciseName, Integer sets, Integer repetitions,
                                  BigDecimal weightKg) {}

    public record StrengthResponse(Long id, String exerciseName, Integer sets, Integer repetitions, BigDecimal weightKg) {
        static StrengthResponse from(StrengthExercise exercise) {
            return new StrengthResponse(exercise.getId(), exercise.getExerciseName(), exercise.getSets(),
                    exercise.getRepetitions(), exercise.getWeightKg());
        }
    }
    public record ExerciseResponse(Long id, LocalDate sessionDate, String activityType, String activityName,
                                   Integer durationMinutes, String intensity, String notes,
                                   List<StrengthResponse> strengthExercises) {
        static ExerciseResponse from(ExerciseSession s) {
            return new ExerciseResponse(s.getId(), s.getSessionDate(), s.getActivityType(), s.getActivityName(),
                    s.getDurationMinutes(), s.getIntensity(), s.getNotes(),
                    s.getStrengthExercises().stream().map(StrengthResponse::from).toList());
        }
    }
}
