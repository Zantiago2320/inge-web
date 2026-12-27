package com.saludhabitos.config;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.cors.DefaultCorsProcessor;

class SecurityConfigTest {
    @Test
    void deniedAccessReturnsProblemDetailWith403() throws Exception {
        ObjectMapper objectMapper = new ObjectMapper();
        MockHttpServletResponse response = new MockHttpServletResponse();

        new SecurityConfig().accessDeniedHandler(objectMapper).handle(
                new MockHttpServletRequest(), response, new AccessDeniedException("not allowed"));

        JsonNode body = objectMapper.readTree(response.getContentAsByteArray());
        assertEquals(HttpServletResponse.SC_FORBIDDEN, response.getStatus());
        assertEquals(403, body.get("status").asInt());
        assertEquals("Forbidden", body.get("title").asText());
    }

    @Test
    void corsRejectsUnlistedOriginWith403() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setMethod("OPTIONS");
        request.addHeader("Origin", "https://unlisted.example");
        request.addHeader("Access-Control-Request-Method", "GET");
        MockHttpServletResponse response = new MockHttpServletResponse();
        var cors = new SecurityConfig().corsConfigurationSource("https://frontend.example");

        boolean continued = new DefaultCorsProcessor().processRequest(
                cors.getCorsConfiguration(request), request, response);

        assertEquals(false, continued);
        assertEquals(HttpServletResponse.SC_FORBIDDEN, response.getStatus());
    }
}
