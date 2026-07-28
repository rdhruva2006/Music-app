package com.musicapp.controller;

import com.musicapp.dto.CatalogSongDto;
import com.musicapp.service.CatalogService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;
import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CatalogControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private CatalogService catalogService;

    @Test
    void testCatalogSearchSuccess() throws Exception {
        CatalogSongDto song = CatalogSongDto.builder()
                .appleCatalogId(12345L)
                .title("Blank Space")
                .artistName("Taylor Swift")
                .genre("Pop")
                .releaseDate("2014-10-27")
                .artworkUrl("https://example.com/art.jpg")
                .durationMs(231000L)
                .trackCount(13)
                .build();

        when(catalogService.searchCatalog("Taylor")).thenReturn(List.of(song));

        mockMvc.perform(get("/api/catalog/search")
                        .param("query", "Taylor")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].appleCatalogId", is(12345)))
                .andExpect(jsonPath("$[0].title", is("Blank Space")))
                .andExpect(jsonPath("$[0].artistName", is("Taylor Swift")))
                .andExpect(jsonPath("$[0].genre", is("Pop")))
                .andExpect(jsonPath("$[0].durationMs", is(231000)));
    }

    @Test
    void testCatalogSearchEmptyQuery() throws Exception {
        when(catalogService.searchCatalog("")).thenReturn(Collections.emptyList());

        mockMvc.perform(get("/api/catalog/search")
                        .param("query", "")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void testCatalogSearchApiErrorFallback() throws Exception {
        when(catalogService.searchCatalog(anyString())).thenReturn(Collections.emptyList());

        mockMvc.perform(get("/api/catalog/search")
                        .param("query", "UnknownQuery123")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }
}
