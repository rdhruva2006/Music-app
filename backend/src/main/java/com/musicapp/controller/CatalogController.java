package com.musicapp.controller;

import com.musicapp.dto.CatalogSongDto;
import com.musicapp.service.CatalogService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/catalog")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/search")
    public ResponseEntity<List<CatalogSongDto>> searchCatalog(@RequestParam("query") String query) {
        List<CatalogSongDto> results = catalogService.searchCatalog(query);
        return ResponseEntity.ok(results);
    }
}
