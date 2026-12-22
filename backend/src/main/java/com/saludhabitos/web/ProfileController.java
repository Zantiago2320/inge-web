package com.saludhabitos.web;

import java.math.BigDecimal;
import java.security.Principal;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.saludhabitos.domain.UserProfile;
import com.saludhabitos.service.UserProfileService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final UserProfileService profiles;

    public ProfileController(UserProfileService profiles) { this.profiles = profiles; }

    @GetMapping
    public ProfileResponse get(Principal principal) { return ProfileResponse.from(profiles.get(principal.getName())); }

    @PutMapping
    public ProfileResponse save(@Valid @RequestBody ProfileRequest r, Principal principal) {
        return ProfileResponse.from(profiles.save(principal.getName(), r.weightKg(), r.heightCm(), r.activityLevel()));
    }

    public record ProfileRequest(@DecimalMin("20") @DecimalMax("400") BigDecimal weightKg,
                                 @DecimalMin("50") @DecimalMax("260") BigDecimal heightCm,
                                 String activityLevel) {}

    public record ProfileResponse(BigDecimal weightKg, BigDecimal heightCm, String activityLevel) {
        static ProfileResponse from(UserProfile p) {
            return new ProfileResponse(p.getWeightKg(), p.getHeightCm(), p.getActivityLevel());
        }
    }
}
