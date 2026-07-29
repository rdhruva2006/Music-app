package com.musicapp.service;

import com.musicapp.dto.CatalogSongDto;
import com.musicapp.dto.ITunesSearchResult;
import com.musicapp.dto.ITunesTrack;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CatalogService {

    private static final Logger logger = LoggerFactory.getLogger(CatalogService.class);

    private final RestTemplate restTemplate;
    private final String itunesApiUrl;

    public CatalogService(RestTemplate restTemplate,
                          @Value("${itunes.api.url:https://itunes.apple.com/search}") String itunesApiUrl) {
        this.restTemplate = restTemplate;
        this.itunesApiUrl = itunesApiUrl;
    }

    public List<CatalogSongDto> searchCatalog(String query) {
        if (!StringUtils.hasText(query)) {
            return Collections.emptyList();
        }

        try {
            URI uri;
            if (itunesApiUrl.contains("{query}")) {
                uri = UriComponentsBuilder.fromUriString(itunesApiUrl.replace("{query}", query))
                        .build()
                        .toUri();
            } else {
                uri = UriComponentsBuilder.fromHttpUrl(itunesApiUrl)
                        .queryParam("term", query)
                        .queryParam("entity", "song")
                        .queryParam("limit", 25)
                        .build()
                        .toUri();
            }

            String json = restTemplate.getForObject(uri, String.class);
            ObjectMapper mapper = new ObjectMapper();
            ITunesSearchResult response = mapper.readValue(json, ITunesSearchResult.class);

            if (response == null || response.getResults() == null) {
                return Collections.emptyList();
            }

            return response.getResults().stream()
                    .map(this::mapToCatalogSongDto)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            logger.error("Error fetching songs from iTunes API: {}", e.getMessage(), e);
            return Collections.emptyList();
        }
    }

    private CatalogSongDto mapToCatalogSongDto(ITunesTrack track) {
        String artworkUrl = track.getArtworkUrl100();
        if (!StringUtils.hasText(artworkUrl)) {
            artworkUrl = track.getArtworkUrl60();
        }

        return CatalogSongDto.builder()
                .appleCatalogId(track.getTrackId())
                .title(track.getTrackName())
                .artistName(track.getArtistName())
                .genre(track.getPrimaryGenreName())
                .releaseDate(track.getReleaseDate())
                .artworkUrl(artworkUrl)
                .durationMs(track.getTrackTimeMillis())
                .trackCount(track.getTrackCount())
                .build();
    }
}
