package com.musicapp.controller;

import com.musicapp.dto.SaveSongRequest;
import com.musicapp.dto.SavedSongDto;
import com.musicapp.dto.UpdateSongRequest;
import com.musicapp.service.LibraryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/library")
public class LibraryController {

    private final LibraryService libraryService;

    public LibraryController(LibraryService libraryService) {
        this.libraryService = libraryService;
    }

    @PostMapping
    public ResponseEntity<SavedSongDto> saveSong(@Valid @RequestBody SaveSongRequest request,
                                                Authentication authentication) {
        String email = authentication.getName();
        SavedSongDto savedSong = libraryService.saveSong(email, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedSong);
    }

    @GetMapping
    public ResponseEntity<List<SavedSongDto>> getUserLibrary(Authentication authentication) {
        String email = authentication.getName();
        List<SavedSongDto> library = libraryService.getUserLibrary(email);
        return ResponseEntity.ok(library);
    }

    @PutMapping("/{id}")
    public ResponseEntity<SavedSongDto> updateSong(@PathVariable("id") Long id,
                                                   @Valid @RequestBody UpdateSongRequest request,
                                                   Authentication authentication) {
        String email = authentication.getName();
        SavedSongDto updatedSong = libraryService.updateSong(email, id, request);
        return ResponseEntity.ok(updatedSong);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSong(@PathVariable("id") Long id,
                                           Authentication authentication) {
        String email = authentication.getName();
        libraryService.deleteSong(email, id);
        return ResponseEntity.noContent().build();
    }
}
