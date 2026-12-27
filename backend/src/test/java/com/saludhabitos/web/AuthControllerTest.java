package com.saludhabitos.web;

import com.saludhabitos.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.standaloneSetup;

class AuthControllerTest {
    private final AuthService authService = mock(AuthService.class);
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = standaloneSetup(new AuthController(authService)).build();
    }

    @Test
    void deleteAccountRequiresAndPassesTheCurrentPassword() throws Exception {
        mvc.perform(delete("/api/auth/me")
                        .principal(() -> "ana@example.com")
                        .contentType(APPLICATION_JSON)
                        .content("{\"password\":\"current-password\"}"))
                .andExpect(status().isNoContent());

        verify(authService).deleteAccount("ana@example.com", "current-password");
    }
}
