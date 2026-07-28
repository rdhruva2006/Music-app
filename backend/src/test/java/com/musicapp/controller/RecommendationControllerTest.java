package com.musicapp.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.musicapp.dto.SaveSongRequest;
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

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class RecommendationControllerTest {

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

    private String userToken;
    private User testUser;

    @BeforeEach
    void setUp() {
        savedSongRepository.deleteAll();
        userRepository.deleteAll();

        testUser = userRepository.save(User.builder()
                .email("recommenduser@example.com")
                .password(passwordEncoder.encode("password123"))
                .build());

        userToken = jwtTokenProvider.generateToken(testUser.getEmail());
    }

    @Test
    void testRecommendationsUnauthenticated() throws Exception {
        mockMvc.perform(get("/api/recommendations"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testRecommendationsEmptyLibraryFallback() throws Exception {
        mockMvc.perform(get("/api/recommendations")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recommendations", notNullValue()))
                .andExpect(jsonPath("$.recommendations", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.recommendations[0].title", not(emptyOrNullString())))
                .andExpect(jsonPath("$.recommendations[0].artistName", not(emptyOrNullString())))
                .andExpect(jsonPath("$.recommendations[0].genre", not(emptyOrNullString())))
                .andExpect(jsonPath("$.recommendations[0].rationale", not(emptyOrNullString())));
    }

    @Test
    void testRecommendationsWithSavedLibrary() throws Exception {
        SaveSongRequest song = SaveSongRequest.builder()
                .appleCatalogId(999L)
                .title("Midnight City")
                .artistName("M83")
                .genre("Synthwave")
                .userRating(5)
                .userNotes("Synth masterwork")
                .build();

        mockMvc.perform(post("/api/library")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(song)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/recommendations")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recommendations", notNullValue()))
                .andExpect(jsonPath("$.recommendations", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.recommendations[0].title", not(emptyOrNullString())))
                .andExpect(jsonPath("$.recommendations[0].rationale", containsString("Synthwave")));
    }
}
