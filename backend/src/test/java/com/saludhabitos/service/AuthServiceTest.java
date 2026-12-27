package com.saludhabitos.service;

import com.saludhabitos.domain.UserAccount;
import com.saludhabitos.repository.UserAccountRepository;
import com.saludhabitos.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock UserAccountRepository users;
    @Mock PasswordEncoder passwordEncoder;
    @Mock JwtService jwtService;

    private AuthService service;

    @BeforeEach
    void setUp() {
        service = new AuthService(users, passwordEncoder, jwtService);
    }

    @Test
    void deletesAccountWhenCurrentPasswordMatches() {
        UserAccount user = new UserAccount("Ana", "ana@example.com", "password-hash");
        when(users.findByEmail("ana@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("current-password", "password-hash")).thenReturn(true);

        service.deleteAccount("ana@example.com", "current-password");

        verify(users).delete(user);
    }

    @Test
    void rejectsAccountDeletionWhenCurrentPasswordDoesNotMatch() {
        UserAccount user = new UserAccount("Ana", "ana@example.com", "password-hash");
        when(users.findByEmail("ana@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-password", "password-hash")).thenReturn(false);

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> service.deleteAccount("ana@example.com", "wrong-password"));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        verify(users, never()).delete(user);
    }
}
