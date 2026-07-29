# Project: Music Catalog Insights Platform

## Architecture
The platform is a multi-tenant web application for searching music catalogs, building a personal library, analyzing catalog metrics, and getting AI-generated song recommendations.

### Components
1. **Backend (Java / Spring Boot)**:
   - Security: JWT Authentication & Auth endpoints (`/api/auth/register`, `/api/auth/login`).
   - Catalog: iTunes Search API integration (`/api/catalog/search`).
   - Library: PostgreSQL multi-tenant CRUD (`/api/library`).
   - AI Insights: Gemini API integration (`/api/recommendations`).
   - Centralized Exception Handling & Input Validation.
2. **Frontend (Next.js App Router)**:
   - Search Page: iTunes search with preview/save functionality.
   - Library Page: View, edit rating/notes, delete saved songs.
   - Analytics Dashboard: 4 distinct Recharts charts (Genre Donut, Release Year Bar, User Rating Bar, Avg Duration Line).
   - AI Recommendations Page: Gemini-based personalized recommendations.
3. **Database (PostgreSQL)**:
   - Tables: `users` (id, email, password_hash, created_at), `saved_songs` (id, user_id, apple_catalog_id, title, artist_name, genre, release_date, track_count, duration_ms, artwork_url, user_rating, user_notes, created_at, updated_at).
   - Enforced user isolation per `user_id`.

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| E2E | E2E Testing Suite | Comprehensive test harness & Tiers 1-4 test cases (53 tests) | None | DONE |
| 1 | Backend Infra & Auth | Spring Boot setup, PostgreSQL DB connection, User entity & JWT Auth | None | DONE |
| 2 | iTunes & Library CRUD | iTunes API integration service, SavedSong DB entity, CRUD REST endpoints with validation | M1 | DONE |
| 3 | AI Recommendations API | Gemini API client integration, prompt engineering for song recommendations | M2 | DONE |
| 4 | Next.js Frontend & UI | Next.js setup, Auth state, Search page, Library CRUD UI | M1, M2 | DONE |
| 5 | Analytics Dashboard | Recharts integration, 4 distinct charts analyzing user library | M4 | DONE |
| 6 | E2E Pass, README & Deploy | Pass 100% E2E tests, README, Git repo setup, Docker multi-stage builds | M1-M5, E2E | DONE |

## Interface Contracts

### Auth Endpoints
- `POST /api/auth/register` -> `{ email, password }` => `{ token, user }`
- `POST /api/auth/login` -> `{ email, password }` => `{ token, user }`

### Catalog Endpoints
- `GET /api/catalog/search?query={term}` => `[ { appleCatalogId, title, artistName, genre, releaseDate, artworkUrl, durationMs, trackCount } ]`

### Library Endpoints (JWT required)
- `POST /api/library` -> `{ appleCatalogId, title, artistName, genre, releaseDate, artworkUrl, durationMs, userRating, userNotes }` => SavedSong
- `GET /api/library` => `[ SavedSong ]`
- `PUT /api/library/{id}` -> `{ userRating, userNotes }` => SavedSong
- `DELETE /api/library/{id}` => `204 No Content`

### Recommendations Endpoint (JWT required)
- `GET /api/recommendations` => `{ recommendations: [ { title, artistName, genre, rationale } ] }`

## Code Layout
```
/
├── backend/                  # Java / Spring Boot application
│   ├── src/main/java/com/musicapp/
│   │   ├── config/           # Security, JWT, CORS, RestTemplate/WebClient
│   │   ├── controller/       # Auth, Catalog, Library, Recommendation controllers
│   │   ├── dto/              # Auth DTOs, Catalog DTOs, Library DTOs, Recommendation DTOs
│   │   ├── entity/           # User, SavedSong JPA entities
│   │   ├── exception/        # GlobalExceptionHandler, Custom exceptions
│   │   ├── repository/       # UserRepository, SavedSongRepository
│   │   └── service/          # AuthService, CatalogService, LibraryService, RecommendationService
│   ├── src/main/resources/   # application.yml / application-test.yml
│   ├── src/test/java/        # Unit & Integration tests
│   ├── Dockerfile            # Production multi-stage Docker build
│   └── pom.xml
├── frontend/                 # Next.js App Router application
│   ├── src/app/              # Next.js pages (search, library, analytics, recommendations, login, register)
│   ├── src/components/       # UI components, Charts, Nav
│   ├── src/lib/              # API client, Auth context, utilities
│   ├── Dockerfile            # Production multi-stage Docker build
│   ├── package.json
│   └── next.config.js
├── e2e/                      # E2E test scripts & runner (53 tests)
├── docker-compose.yml        # PostgreSQL + Spring Boot + Next.js orchestration
├── README.md                 # Complete project documentation
└── TEST_READY.md             # Signal when E2E test suite is complete
```
