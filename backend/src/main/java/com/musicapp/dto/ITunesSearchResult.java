package com.musicapp.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ITunesSearchResult {
    private int resultCount;
    private List<ITunesTrack> results;
}
