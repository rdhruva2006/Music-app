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
   - Analytics Dashboard: At least 4 distinct charts (Recharts / Chart.js) visualizing library data (e.g. Genre Distribution, Release Year Histogram, User Rating Breakdown, Duration/Track Metrics).
   - AI Recommendations Page / Component: Gemini-based personalized recommendations.
3. **Database (PostgreSQL)**:
   - Tables: `users` (id, email, password_hash, created_at), `saved_songs` (id, user_id, apple_catalog_id, title, artist_name, genre, release_date, track_count/duration, artwork_url, user_rating, user_notes, created_at, updated_at).
   - Enforced user isolation per `user_id`.

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| E2E | E2E Testing Suite | Comprehensive test harness & Tiers 1-4 test cases | None | DONE |
| 1 | Backend Infra & Auth | Spring Boot setup, PostgreSQL DB connection, User entity & JWT Auth | None | DONE |
| 2 | iTunes & Library CRUD | iTunes API integration service, SavedSong DB entity, CRUD REST endpoints with validation | M1 | IN_PROGRESS |
| 3 | AI Recommendations API | Gemini API client integration, prompt engineering for song recommendations | M2 | IN_PROGRESS |
| 4 | Next.js Frontend & UI | Next.js setup, Auth state, Search page, Library CRUD UI | M1, M2 | IN_PROGRESS |
| 5 | Analytics Dashboard | Recharts/Chart.js integration, 4 distinct charts analyzing user library | M4 | IN_PROGRESS |
| 6 | E2E Pass, GitHub & Deploy | Pass 100% E2E tests, README, GitHub repo setup, Live deployment (Vercel/Render) | M1-M5, E2E | PLANNED |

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
│   └── pom.xml
├── frontend/                 # Next.js App Router application
│   ├── src/app/              # Next.js pages (search, library, analytics, recommendations, login, register)
│   ├── src/components/       # UI components, Charts, Nav
│   ├── src/lib/              # API client, Auth context, utilities
│   ├── package.json
│   └── next.config.js
├── e2e/                      # E2E test scripts & runner
├── README.md                 # Required documentation
└── TEST_READY.md             # Signal when E2E test suite is complete
```
