package com.saludhabitos.service;

import com.saludhabitos.domain.DailyEntry;
import com.saludhabitos.repository.DailyEntryRepository;
import com.saludhabitos.repository.UserAccountRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class DailyEntryService {
    private final DailyEntryRepository entries;
    private final UserAccountRepository users;

    public DailyEntryService(DailyEntryRepository entries, UserAccountRepository users) {
        this.entries = entries;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<DailyEntry> listForUser(String email) {
        return entries.findAllByUserIdOrderByEntryDateDesc(userId(email));
    }

    @Transactional
    public DailyEntry createForUser(String email, LocalDate entryDate, Double sleepHours,
                                    Integer waterGlasses, String mood, String notes) {
        Long ownerId = userId(email);
        if (entries.findByUserIdAndEntryDate(ownerId, entryDate).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un registro para esa fecha");
        }

        var owner = users.findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        return entries.save(new DailyEntry(owner, entryDate, sleepHours, waterGlasses, mood, notes));
    }

    private Long userId(String email) {
        return users.findByEmail(email).map(user -> user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
}
