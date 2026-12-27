package com.saludhabitos.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class JwtServiceTest {
    @Test
    void generatesAndReadsTokenWithValidConfiguration() {
        JwtService service = new JwtService("0123456789abcdef0123456789abcdef", 60);

        assertEquals("user@example.com", service.extractEmail(service.generate("user@example.com")));
    }

    @Test
    void rejectsMissingOrWeakSecret() {
        assertThrows(IllegalArgumentException.class, () -> new JwtService("", 60));
        assertThrows(IllegalArgumentException.class, () -> new JwtService("too-short", 60));
    }

    @Test
    void rejectsNonPositiveExpiration() {
        assertThrows(IllegalArgumentException.class,
                () -> new JwtService("0123456789abcdef0123456789abcdef", 0));
    }
}
