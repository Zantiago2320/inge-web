package com.saludhabitos.web;

import com.saludhabitos.service.DailyEntryService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.http.HttpStatus.NOT_FOUND;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.standaloneSetup;

class DailyEntryControllerTest {
    private final DailyEntryService entries = mock(DailyEntryService.class);
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = standaloneSetup(new DailyEntryController(entries)).build();
    }

    @Test
    void deleteOwnEntryReturnsNoContent() throws Exception {
        mvc.perform(delete("/api/entries/17").principal(() -> "person@example.com"))
                .andExpect(status().isNoContent());

        verify(entries).deleteForUser("person@example.com", 17L);
    }

    @Test
    void deleteMissingOrForeignEntryReturnsNotFound() throws Exception {
        doThrow(new ResponseStatusException(NOT_FOUND))
                .when(entries).deleteForUser("person@example.com", 17L);

        mvc.perform(delete("/api/entries/17").principal(() -> "person@example.com"))
                .andExpect(status().isNotFound());
    }
}
