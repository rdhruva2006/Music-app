package com.musicapp.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.musicapp.dto.RecommendationItemDto;
import com.musicapp.dto.RecommendationResponse;
import com.musicapp.entity.SavedSong;
import com.musicapp.entity.User;
import com.musicapp.exception.ResourceNotFoundException;
import com.musicapp.repository.SavedSongRepository;
import com.musicapp.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {

    private static final Logger logger = LoggerFactory.getLogger(RecommendationService.class);

    private final SavedSongRepository savedSongRepository;
    private final UserRepository userRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    private final String geminiApiUrl;
    private final String geminiApiKey;

    public RecommendationService(SavedSongRepository savedSongRepository,
                                 UserRepository userRepository,
                                 RestTemplate restTemplate,
                                 ObjectMapper objectMapper,
                                 @Value("${gemini.api.url:https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent}") String geminiApiUrl,
                                 @Value("${gemini.api.key:}") String geminiApiKey) {
        this.savedSongRepository = savedSongRepository;
        this.userRepository = userRepository;
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
        this.geminiApiUrl = geminiApiUrl;
        this.geminiApiKey = geminiApiKey;
    }

    public RecommendationResponse getRecommendations(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        List<SavedSong> userSongs = savedSongRepository.findByUserId(user.getId());

        if (StringUtils.hasText(geminiApiKey)) {
            try {
                List<RecommendationItemDto> aiRecs = fetchFromGemini(userSongs);
                if (aiRecs != null && !aiRecs.isEmpty()) {
                    return RecommendationResponse.builder().recommendations(aiRecs).build();
                }
            } catch (Exception e) {
                logger.warn("Failed to fetch recommendations from Gemini API, falling back to offline recommendations: {}", e.getMessage());
            }
        }

        List<RecommendationItemDto> fallbackRecs = generateFallbackRecommendations(userSongs);
        return RecommendationResponse.builder().recommendations(fallbackRecs).build();
    }

    private List<RecommendationItemDto> fetchFromGemini(List<SavedSong> userSongs) throws Exception {
        String prompt = buildPrompt(userSongs);

        String fullUrl = geminiApiUrl;
        if (!fullUrl.contains("key=")) {
            fullUrl += (fullUrl.contains("?") ? "&" : "?") + "key=" + geminiApiKey;
        }

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
        String responseStr = restTemplate.postForObject(fullUrl, entity, String.class);

        if (!StringUtils.hasText(responseStr)) {
            return null;
        }

        JsonNode root = objectMapper.readTree(responseStr);
        JsonNode candidates = root.path("candidates");
        if (candidates.isArray() && candidates.size() > 0) {
            JsonNode textNode = candidates.get(0).path("content").path("parts").get(0).path("text");
            if (!textNode.isMissingNode()) {
                String rawText = textNode.asText().trim();
                if (rawText.startsWith("```json")) {
                    rawText = rawText.substring(7);
                } else if (rawText.startsWith("```")) {
                    rawText = rawText.substring(3);
                }
                if (rawText.endsWith("```")) {
                    rawText = rawText.substring(0, rawText.length() - 3);
                }
                rawText = rawText.trim();

                return objectMapper.readValue(rawText, new TypeReference<List<RecommendationItemDto>>() {});
            }
        }
        return null;
    }

    private String buildPrompt(List<SavedSong> userSongs) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are an expert music recommendation system. ");

        if (userSongs.isEmpty()) {
            sb.append("The user has not added any songs to their library yet. ");
            sb.append("Recommend 4 popular and diverse songs across different popular genres (Pop, Rock, R&B, Electronic).");
        } else {
            Map<String, Long> genreCounts = userSongs.stream()
                    .filter(s -> StringUtils.hasText(s.getGenre()))
                    .collect(Collectors.groupingBy(SavedSong::getGenre, Collectors.counting()));

            List<String> topGenres = genreCounts.entrySet().stream()
                    .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                    .limit(3)
                    .map(Map.Entry::getKey)
                    .collect(Collectors.toList());

            List<String> topArtists = userSongs.stream()
                    .filter(s -> StringUtils.hasText(s.getArtistName()))
                    .map(SavedSong::getArtistName)
                    .distinct()
                    .limit(5)
                    .collect(Collectors.toList());

            List<String> topRated = userSongs.stream()
                    .filter(s -> s.getUserRating() != null && s.getUserRating() >= 4)
                    .map(s -> s.getTitle() + " by " + s.getArtistName() + " (" + s.getUserRating() + "/5)")
                    .limit(5)
                    .collect(Collectors.toList());

            sb.append("User's music library summary: ");
            if (!topGenres.isEmpty()) {
                sb.append("Top genres: ").append(String.join(", ", topGenres)).append(". ");
            }
            if (!topArtists.isEmpty()) {
                sb.append("Favorite artists: ").append(String.join(", ", topArtists)).append(". ");
            }
            if (!topRated.isEmpty()) {
                sb.append("Highest rated songs: ").append(String.join(", ", topRated)).append(". ");
            }
            sb.append("Recommend 4 songs that match this user's taste.");
        }

        sb.append(" RETURN ONLY A JSON ARRAY OF OBJECTS with exact key names: \"title\", \"artistName\", \"genre\", \"rationale\". Do not include any extra text or markdown code formatting.");
        return sb.toString();
    }

    private List<RecommendationItemDto> generateFallbackRecommendations(List<SavedSong> userSongs) {
        if (userSongs == null || userSongs.isEmpty()) {
            return List.of(
                    RecommendationItemDto.builder()
                            .title("As It Was")
                            .artistName("Harry Styles")
                            .genre("Pop")
                            .rationale("Popular upbeat pop track for new catalog listeners.")
                            .build(),
                    RecommendationItemDto.builder()
                            .title("Blinding Lights")
                            .artistName("The Weeknd")
                            .genre("Synthpop")
                            .rationale("Global chart-topping track to start building your library.")
                            .build(),
                    RecommendationItemDto.builder()
                            .title("Flowers")
                            .artistName("Miley Cyrus")
                            .genre("Pop")
                            .rationale("Acclaimed pop track with vibrant production.")
                            .build(),
                    RecommendationItemDto.builder()
                            .title("Cruel Summer")
                            .artistName("Taylor Swift")
                            .genre("Pop")
                            .rationale("Top-streamed song with infectious melodies.")
                            .build()
            );
        }

        Map<String, Long> genreCounts = userSongs.stream()
                .filter(s -> StringUtils.hasText(s.getGenre()))
                .collect(Collectors.groupingBy(SavedSong::getGenre, Collectors.counting()));

        String primaryGenre = genreCounts.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("Pop");

        String primaryArtist = userSongs.stream()
                .filter(s -> StringUtils.hasText(s.getArtistName()))
                .findFirst()
                .map(SavedSong::getArtistName)
                .orElse("Various Artists");

        List<RecommendationItemDto> recs = new ArrayList<>();

        recs.add(RecommendationItemDto.builder()
                .title("Midnight City")
                .artistName("M83")
                .genre("Synthpop")
                .rationale("Tailored recommendation matching your preference for " + primaryGenre + " and artists like " + primaryArtist + ".")
                .build());

        recs.add(RecommendationItemDto.builder()
                .title("Levitating")
                .artistName("Dua Lipa")
                .genre("Pop / Disco")
                .rationale("High-energy track aligned with your top-rated catalog songs.")
                .build());

        recs.add(RecommendationItemDto.builder()
                .title("The Less I Know The Better")
                .artistName("Tame Impala")
                .genre("Indie / Alternative")
                .rationale("Acclaimed track complementing your saved music collection.")
                .build());

        recs.add(RecommendationItemDto.builder()
                .title("Starboy")
                .artistName("The Weeknd")
                .genre("R&B / Pop")
                .rationale("Popular track matching your library's musical taste.")
                .build());

        return recs;
    }
}
