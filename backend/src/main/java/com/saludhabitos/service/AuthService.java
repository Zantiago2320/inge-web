package com.saludhabitos.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.saludhabitos.domain.UserAccount;
import com.saludhabitos.repository.UserAccountRepository;
import com.saludhabitos.security.JwtService;

@Service
public class AuthService {
    private final UserAccountRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserAccountRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResult register(String name, String email, String password) {
        String normalizedEmail = email.trim().toLowerCase();
        if (users.existsByEmail(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo");
        }
        UserAccount user = users.save(new UserAccount(name.trim(), normalizedEmail, passwordEncoder.encode(password)));
        return result(user);
    }

    public AuthResult login(String email, String password) {
        UserAccount user = users.findByEmail(email.trim().toLowerCase())
                .filter(account -> passwordEncoder.matches(password, account.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos"));
        return result(user);
    }

    @Transactional
    public void deleteAccount(String email, String password) {
        UserAccount user = users.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "La contraseña actual no es correcta.");
        }
        users.delete(user);
    }

    private AuthResult result(UserAccount user) {
        return new AuthResult(jwtService.generate(user.getEmail()), user.getEmail(), user.getName());
    }

    public record AuthResult(String token, String email, String name) {}
}