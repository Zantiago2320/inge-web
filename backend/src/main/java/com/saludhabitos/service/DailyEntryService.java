package com.saludhabitos.service;

import com.saludhabitos.domain.DailyEntry;
import com.saludhabitos.domain.FoodOption;
import com.saludhabitos.repository.DailyEntryRepository;
import com.saludhabitos.repository.FoodOptionRepository;
import com.saludhabitos.repository.UserAccountRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class DailyEntryService {
    private final DailyEntryRepository entries;
    private final UserAccountRepository users;
    private final FoodOptionRepository foods;

    public DailyEntryService(DailyEntryRepository entries, UserAccountRepository users, FoodOptionRepository foods) {
        this.entries = entries;
        this.users = users;
        this.foods = foods;
    }

    @Transactional(readOnly = true)
    public List<DailyEntry> listForUser(String email) {
        return entries.findAllByUserIdOrderByEntryDateDesc(userId(email));
    }

    @Transactional
    public DailyEntry createForUser(String email, LocalDate entryDate, Double sleepHours,
                                    Integer waterGlasses, String mood, String notes, List<Long> foodIds) {
        Long ownerId = userId(email);
        if (entries.findByUserIdAndEntryDate(ownerId, entryDate).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un registro para esa fecha");
        }

        var owner = users.findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        DailyEntry entry = new DailyEntry(owner, entryDate, sleepHours, waterGlasses, mood, notes);
        entry.setFoods(resolveFoods(foodIds));
        return entries.save(entry);
    }

    @Transactional
    public DailyEntry updateForUser(String email, Long id, LocalDate entryDate, Double sleepHours,
                                    Integer waterGlasses, String mood, String notes, List<Long> foodIds) {
        Long ownerId = userId(email);
        // findByIdAndUserId: un registro ajeno se ve igual que uno inexistente (404).
        DailyEntry entry = entries.findByIdAndUserId(id, ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        // Al cambiar de fecha no se puede pisar otro registro del mismo usuario.
        entries.findByUserIdAndEntryDate(ownerId, entryDate)
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> { throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un registro para esa fecha"); });
        entry.update(entryDate, sleepHours, waterGlasses, mood, notes);
        entry.setFoods(resolveFoods(foodIds));
        return entries.save(entry);
    }

    @Transactional
    public void deleteForUser(String email, Long id) {
        Long ownerId = userId(email);
        DailyEntry entry = entries.findByIdAndUserId(id, ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        entries.delete(entry);
    }

    private Set<FoodOption> resolveFoods(List<Long> foodIds) {
        if (foodIds == null || foodIds.isEmpty()) return new HashSet<>();
        Set<Long> ids = new HashSet<>(foodIds);
        List<FoodOption> found = foods.findAllById(ids);
        if (found.size() != ids.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Alguno de los alimentos no existe");
        }
        return new HashSet<>(found);
    }

    private Long userId(String email) {
        return users.findByEmail(email).map(user -> user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
}
