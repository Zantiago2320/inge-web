package com.saludhabitos.config;

import com.saludhabitos.repository.UserAccountRepository;
import com.saludhabitos.security.JwtAuthenticationFilter;
import com.saludhabitos.security.JwtService;
import com.saludhabitos.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = com.saludhabitos.web.AuthController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
class AuthSecurityTest {
    @Autowired MockMvc mvc;

    @MockitoBean AuthService authService;
    @MockitoBean JwtService jwtService;
    @MockitoBean UserAccountRepository users;

    @Test
    void accountDeletionRequiresAnAuthenticatedRequest() throws Exception {
        mvc.perform(delete("/api/auth/me")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"password\":\"current-password\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginRemainsPublic() throws Exception {
        when(authService.login("ana@example.com", "current-password"))
                .thenReturn(new AuthService.AuthResult("token", "ana@example.com", "Ana"));

        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ana@example.com\",\"password\":\"current-password\"}"))
                .andExpect(status().isOk());

        verify(authService).login("ana@example.com", "current-password");
    }
}
