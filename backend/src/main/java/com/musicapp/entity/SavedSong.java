package com.musicapp.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "saved_songs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SavedSong {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "apple_catalog_id")
    private Long appleCatalogId;

    private String title;

    @Column(name = "artist_name")
    private String artistName;

    private String genre;

    @Column(name = "release_date")
    private String releaseDate;

    @Column(name = "track_count")
    private Integer trackCount;

    @Column(name = "duration_ms")
    private Long durationMs;

    @Column(name = "artwork_url")
    private String artworkUrl;

    @Column(name = "user_rating")
    private Integer userRating;

    @Column(name = "user_notes")
    private String userNotes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
