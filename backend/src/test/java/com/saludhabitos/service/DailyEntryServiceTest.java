package com.saludhabitos.service;

import com.saludhabitos.domain.DailyEntry;
import com.saludhabitos.domain.UserAccount;
import com.saludhabitos.repository.DailyEntryRepository;
import com.saludhabitos.repository.UserAccountRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DailyEntryServiceTest {
    @Mock
    private DailyEntryRepository entries;

    @Mock
    private UserAccountRepository users;

    @InjectMocks
    private DailyEntryService service;

    @Test
    void listsEntriesForAuthenticatedAccount() {
        UserAccount user = userWithId(42L);
        when(users.findByEmail("person@example.com")).thenReturn(Optional.of(user));
        List<DailyEntry> expected = List.of(new DailyEntry(user, LocalDate.of(2026, 12, 9),
                7.0, 5, "Bien", null));
        when(entries.findAllByUserIdOrderByEntryDateDesc(42L)).thenReturn(expected);

        assertSame(expected, service.listForUser("person@example.com"));
    }

    @Test
    void createsEntryForAuthenticatedAccount() {
        UserAccount user = userWithId(42L);
        when(users.findByEmail("person@example.com")).thenReturn(Optional.of(user));
        when(users.findById(42L)).thenReturn(Optional.of(user));
        LocalDate date = LocalDate.of(2026, 12, 9);
        when(entries.findByUserIdAndEntryDate(42L, date)).thenReturn(Optional.empty());
        when(entries.save(any(DailyEntry.class))).thenAnswer(invocation -> invocation.getArgument(0));

        DailyEntry created = service.createForUser("person@example.com", date, 7.5, 6, "Bien", "Nota");

        assertEquals(42L, created.getUserId());
        assertEquals(date, created.getEntryDate());
        assertEquals(7.5, created.getSleepHours());
        assertEquals(6, created.getWaterGlasses());
        ArgumentCaptor<DailyEntry> savedEntry = ArgumentCaptor.forClass(DailyEntry.class);
        verify(entries).save(savedEntry.capture());
        assertEquals("Nota", savedEntry.getValue().getNotes());
    }

    @Test
    void rejectsDuplicateDateForSameAccount() {
        UserAccount user = userWithId(42L);
        when(users.findByEmail("person@example.com")).thenReturn(Optional.of(user));
        LocalDate date = LocalDate.of(2026, 12, 9);
        when(entries.findByUserIdAndEntryDate(42L, date))
                .thenReturn(Optional.of(new DailyEntry(user, date, 7.0, 5, null, null)));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.createForUser("person@example.com", date, 7.0, 5, null, null));
        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verify(entries, never()).save(any(DailyEntry.class));
    }

    private UserAccount userWithId(Long id) {
        UserAccount user = new UserAccount("Test", "person@example.com", "password-hash");
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }
}
