package com.saludhabitos.service;

import java.math.BigDecimal;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.saludhabitos.domain.UserAccount;
import com.saludhabitos.domain.UserProfile;
import com.saludhabitos.repository.UserAccountRepository;
import com.saludhabitos.repository.UserProfileRepository;

@Service
public class UserProfileService {
    static final Set<String> LEVELS = Set.of("SEDENTARIO", "MODERADO", "ACTIVO");

    private final UserProfileRepository profiles;
    private final UserAccountRepository users;

    public UserProfileService(UserProfileRepository profiles, UserAccountRepository users) {
        this.profiles = profiles;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public UserProfile get(String email) {
        UserAccount user = user(email);
        return profiles.findById(user.getId()).orElseGet(() -> new UserProfile(user));
    }

    @Transactional
    public UserProfile save(String email, BigDecimal weightKg, BigDecimal heightCm, String activityLevel) {
        if (weightKg != null && (weightKg.signum() <= 0 || weightKg.compareTo(BigDecimal.valueOf(400)) > 0)
                || heightCm != null && (heightCm.compareTo(BigDecimal.valueOf(50)) < 0
                || heightCm.compareTo(BigDecimal.valueOf(260)) > 0)
                || activityLevel != null && !LEVELS.contains(activityLevel)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Datos de perfil fuera de rango");
        }
        UserAccount user = user(email);
        UserProfile profile = profiles.findById(user.getId()).orElseGet(() -> new UserProfile(user));
        profile.update(weightKg, heightCm, activityLevel);
        return profiles.save(profile);
    }

    private UserAccount user(String email) {
        return users.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
}
