package com.musicapp.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.musicapp.dto.RegisterRequest;
import com.musicapp.dto.SaveSongRequest;
import com.musicapp.dto.UpdateSongRequest;
import com.musicapp.entity.User;
import com.musicapp.repository.SavedSongRepository;
import com.musicapp.repository.UserRepository;
import com.musicapp.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class LibraryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SavedSongRepository savedSongRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String userAToken;
    private String userBToken;
    private User userA;
    private User userB;

    @BeforeEach
    void setUp() {
        savedSongRepository.deleteAll();
        userRepository.deleteAll();

        userA = userRepository.save(User.builder()
                .email("usera@example.com")
                .password(passwordEncoder.encode("password123"))
                .build());

        userB = userRepository.save(User.builder()
                .email("userb@example.com")
                .password(passwordEncoder.encode("password123"))
                .build());

        userAToken = jwtTokenProvider.generateToken(userA.getEmail());
        userBToken = jwtTokenProvider.generateToken(userB.getEmail());
    }

    @Test
    void testSaveSongSuccess() throws Exception {
        SaveSongRequest request = SaveSongRequest.builder()
                .appleCatalogId(101L)
                .title("Levitating")
                .artistName("Dua Lipa")
                .genre("Pop")
                .releaseDate("2020-03-27")
                .artworkUrl("https://example.com/cover.jpg")
                .durationMs(203000L)
                .trackCount(12)
                .userRating(5)
                .userNotes("Awesome track!")
                .build();

        mockMvc.perform(post("/api/library")
                        .header("Authorization", "Bearer " + userAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andExpect(jsonPath("$.userId", is(userA.getId().intValue())))
                .andExpect(jsonPath("$.title", is("Levitating")))
                .andExpect(jsonPath("$.artistName", is("Dua Lipa")))
                .andExpect(jsonPath("$.userRating", is(5)))
                .andExpect(jsonPath("$.userNotes", is("Awesome track!")));

        assertEquals(1, savedSongRepository.findByUserId(userA.getId()).size());
    }

    @Test
    void testSaveSongValidationFailure() throws Exception {
        SaveSongRequest invalidRequest = SaveSongRequest.builder()
                .title("") // Blank title
                .artistName("Artist")
                .userRating(10) // Invalid rating > 5
                .build();

        mockMvc.perform(post("/api/library")
                        .header("Authorization", "Bearer " + userAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status", is(400)));
    }

    @Test
    void testGetUserLibraryMultiTenantIsolation() throws Exception {
        SaveSongRequest songA = SaveSongRequest.builder()
                .appleCatalogId(101L)
                .title("Song A")
                .artistName("Artist A")
                .userRating(4)
                .build();

        SaveSongRequest songB = SaveSongRequest.builder()
                .appleCatalogId(102L)
                .title("Song B")
                .artistName("Artist B")
                .userRating(5)
                .build();

        // User A saves Song A
        mockMvc.perform(post("/api/library")
                        .header("Authorization", "Bearer " + userAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(songA)))
                .andExpect(status().isCreated());

        // User B saves Song B
        mockMvc.perform(post("/api/library")
                        .header("Authorization", "Bearer " + userBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(songB)))
                .andExpect(status().isCreated());

        // User A gets library -> returns ONLY Song A
        mockMvc.perform(get("/api/library")
                        .header("Authorization", "Bearer " + userAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title", is("Song A")));

        // User B gets library -> returns ONLY Song B
        mockMvc.perform(get("/api/library")
                        .header("Authorization", "Bearer " + userBToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title", is("Song B")));
    }

    @Test
    void testUpdateSongMultiTenantIsolation() throws Exception {
        SaveSongRequest songA = SaveSongRequest.builder()
                .appleCatalogId(101L)
                .title("Song A")
                .artistName("Artist A")
                .userRating(3)
                .userNotes("Initial note")
                .build();

        MvcResult result = mockMvc.perform(post("/api/library")
                        .header("Authorization", "Bearer " + userAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(songA)))
                .andExpect(status().isCreated())
                .andReturn();

        Long songId = objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();

        UpdateSongRequest updateRequest = UpdateSongRequest.builder()
                .userRating(5)
                .userNotes("Updated note")
                .build();

        // User B attempts to update User A's song -> 404 Not Found
        mockMvc.perform(put("/api/library/" + songId)
                        .header("Authorization", "Bearer " + userBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isNotFound());

        // User A updates User A's song -> 200 OK
        mockMvc.perform(put("/api/library/" + songId)
                        .header("Authorization", "Bearer " + userAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userRating", is(5)))
                .andExpect(jsonPath("$.userNotes", is("Updated note")));
    }

    @Test
    void testDeleteSongMultiTenantIsolation() throws Exception {
        SaveSongRequest songA = SaveSongRequest.builder()
                .appleCatalogId(101L)
                .title("Song A")
                .artistName("Artist A")
                .build();

        MvcResult result = mockMvc.perform(post("/api/library")
                        .header("Authorization", "Bearer " + userAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(songA)))
                .andExpect(status().isCreated())
                .andReturn();

        Long songId = objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();

        // User B attempts to delete User A's song -> 404 Not Found
        mockMvc.perform(delete("/api/library/" + songId)
                        .header("Authorization", "Bearer " + userBToken))
                .andExpect(status().isNotFound());

        // Song A still exists in DB
        assertTrue(savedSongRepository.findById(songId).isPresent());

        // User A deletes Song A -> 204 No Content
        mockMvc.perform(delete("/api/library/" + songId)
                        .header("Authorization", "Bearer " + userAToken))
                .andExpect(status().isNoContent());

        // Song A is now deleted
        assertTrue(savedSongRepository.findById(songId).isEmpty());
    }
}
