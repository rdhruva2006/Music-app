package com.musicapp.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ITunesTrack {
    private Long trackId;
    private String trackName;
    private String artistName;
    private String primaryGenreName;
    private String releaseDate;
    private String artworkUrl100;
    private String artworkUrl60;
    private Long trackTimeMillis;
    private Integer trackCount;
}
