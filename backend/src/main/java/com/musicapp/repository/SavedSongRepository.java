package com.musicapp.repository;

import com.musicapp.entity.SavedSong;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SavedSongRepository extends JpaRepository<SavedSong, Long> {
    List<SavedSong> findByUserId(Long userId);
    Optional<SavedSong> findByIdAndUserId(Long id, Long userId);
    Boolean existsByUserIdAndAppleCatalogId(Long userId, Long appleCatalogId);
}
