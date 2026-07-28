package com.musicapp.service;

import com.musicapp.dto.SaveSongRequest;
import com.musicapp.dto.SavedSongDto;
import com.musicapp.dto.UpdateSongRequest;
import com.musicapp.entity.SavedSong;
import com.musicapp.entity.User;
import com.musicapp.exception.ResourceNotFoundException;
import com.musicapp.repository.SavedSongRepository;
import com.musicapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class LibraryService {

    private final SavedSongRepository savedSongRepository;
    private final UserRepository userRepository;

    public LibraryService(SavedSongRepository savedSongRepository, UserRepository userRepository) {
        this.savedSongRepository = savedSongRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SavedSongDto saveSong(String email, SaveSongRequest request) {
        User user = getUserByEmail(email);

        SavedSong savedSong = SavedSong.builder()
                .userId(user.getId())
                .appleCatalogId(request.getAppleCatalogId())
                .title(request.getTitle())
                .artistName(request.getArtistName())
                .genre(request.getGenre())
                .releaseDate(request.getReleaseDate())
                .artworkUrl(request.getArtworkUrl())
                .durationMs(request.getDurationMs())
                .trackCount(request.getTrackCount())
                .userRating(request.getUserRating())
                .userNotes(request.getUserNotes())
                .build();

        SavedSong saved = savedSongRepository.save(savedSong);
        return mapToDto(saved);
    }

    @Transactional(readOnly = true)
    public List<SavedSongDto> getUserLibrary(String email) {
        User user = getUserByEmail(email);
        List<SavedSong> songs = savedSongRepository.findByUserId(user.getId());
        return songs.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public SavedSongDto updateSong(String email, Long id, UpdateSongRequest request) {
        User user = getUserByEmail(email);
        SavedSong savedSong = savedSongRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Song not found in user library"));

        if (request.getUserRating() != null) {
            savedSong.setUserRating(request.getUserRating());
        }
        if (request.getUserNotes() != null) {
            savedSong.setUserNotes(request.getUserNotes());
        }

        SavedSong updated = savedSongRepository.save(savedSong);
        return mapToDto(updated);
    }

    @Transactional
    public void deleteSong(String email, Long id) {
        User user = getUserByEmail(email);
        SavedSong savedSong = savedSongRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Song not found in user library"));

        savedSongRepository.delete(savedSong);
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    private SavedSongDto mapToDto(SavedSong song) {
        return SavedSongDto.builder()
                .id(song.getId())
                .userId(song.getUserId())
                .appleCatalogId(song.getAppleCatalogId())
                .title(song.getTitle())
                .artistName(song.getArtistName())
                .genre(song.getGenre())
                .releaseDate(song.getReleaseDate())
                .trackCount(song.getTrackCount())
                .durationMs(song.getDurationMs())
                .artworkUrl(song.getArtworkUrl())
                .userRating(song.getUserRating())
                .userNotes(song.getUserNotes())
                .createdAt(song.getCreatedAt())
                .updatedAt(song.getUpdatedAt())
                .build();
    }
}
