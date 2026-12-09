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
                request.waterGlasses(), request.mood(), request.notes());
        return EntryResponse.from(entry);
    }

    public record EntryRequest(@NotNull LocalDate entryDate,
                               @NotNull @Min(0) @Max(24) Double sleepHours,
                               @NotNull @Min(0) @Max(50) Integer waterGlasses,
                               @Size(max = 30) String mood,
                               @Size(max = 1000) String notes) {}

    public record EntryResponse(Long id, LocalDate entryDate, Double sleepHours, Integer waterGlasses,
                                String mood, String notes) {
        static EntryResponse from(DailyEntry entry) {
            return new EntryResponse(entry.getId(), entry.getEntryDate(), entry.getSleepHours(),
                    entry.getWaterGlasses(), entry.getMood(), entry.getNotes());
        }
    }
}
