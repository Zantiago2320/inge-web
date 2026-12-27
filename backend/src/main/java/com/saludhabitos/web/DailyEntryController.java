package com.saludhabitos.web;

import com.saludhabitos.domain.DailyEntry;
import com.saludhabitos.service.DailyEntryService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/entries")
public class DailyEntryController {
    private final DailyEntryService entries;

    public DailyEntryController(DailyEntryService entries) {
        this.entries = entries;
    }

    @GetMapping
    public List<EntryResponse> list(Principal principal) {
        return entries.listForUser(principal.getName()).stream()
                .map(EntryResponse::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EntryResponse create(@Valid @RequestBody EntryRequest request, Principal principal) {
        DailyEntry entry = entries.createForUser(principal.getName(), request.entryDate(), request.sleepHours(),
                request.waterGlasses(), request.mood(), request.notes(), request.foodIds());
        return EntryResponse.from(entry);
    }

    @PutMapping("/{id}")
    public EntryResponse update(@PathVariable Long id, @Valid @RequestBody EntryRequest request, Principal principal) {
        return EntryResponse.from(entries.updateForUser(principal.getName(), id, request.entryDate(),
                request.sleepHours(), request.waterGlasses(), request.mood(), request.notes(), request.foodIds()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Principal principal) {
        entries.deleteForUser(principal.getName(), id);
    }

    public record EntryRequest(@NotNull LocalDate entryDate,
                               @NotNull @Min(0) @Max(24) Double sleepHours,
                               @NotNull @Min(0) @Max(50) Integer waterGlasses,
                               @Size(max = 30) String mood,
                               @Size(max = 1000) String notes,
                               @Size(max = 50) List<Long> foodIds) {}

    public record EntryResponse(Long id, LocalDate entryDate, Double sleepHours, Integer waterGlasses,
                                String mood, String notes, List<FoodRef> foods) {
        static EntryResponse from(DailyEntry entry) {
            List<FoodRef> foods = entry.getFoods().stream()
                    .map(f -> new FoodRef(f.getId(), f.getFoodGroup(), f.getName())).toList();
            return new EntryResponse(entry.getId(), entry.getEntryDate(), entry.getSleepHours(),
                    entry.getWaterGlasses(), entry.getMood(), entry.getNotes(), foods);
        }
    }

    public record FoodRef(Long id, String foodGroup, String name) {}
}
