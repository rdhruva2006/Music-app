package com.musicapp.controller;

import com.musicapp.dto.RecommendationResponse;
import com.musicapp.service.RecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping
    public ResponseEntity<RecommendationResponse> getRecommendations(Authentication authentication) {
        String email = authentication.getName();
        RecommendationResponse recommendations = recommendationService.getRecommendations(email);
        return ResponseEntity.ok(recommendations);
    }
}
