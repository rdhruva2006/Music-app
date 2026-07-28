## 2026-07-28T10:35:00Z
You are a Worker subagent tasked with implementing Milestone 2 (iTunes Integration & Multi-tenant Library CRUD) and Milestone 3 (Gemini AI Recommendations API) for the Music Catalog Insights Platform.

Working directory for agent metadata: d:\Projects from internships\Music app\.agents\worker_m2_1
Project root directory: d:\Projects from internships\Music app
Target backend path: d:\Projects from internships\Music app\backend
Scope document: d:\Projects from internships\Music app\.agents\orchestrator\PROJECT.md
Original Request: d:\Projects from internships\Music app\.agents\orchestrator\ORIGINAL_REQUEST.md

Tasks:
1. **Catalog Search API (`/api/catalog/search`)**:
   - Create `CatalogService.java` querying iTunes Search API (`https://itunes.apple.com/search?term={query}&entity=song&limit=25`). Base URL configurable via `itunes.api.url` in `application.yml`.
   - Create `CatalogController.java` exposing `GET /api/catalog/search?query={term}`. Maps iTunes JSON results to `CatalogSongDto` (`appleCatalogId`, `title`, `artistName`, `genre`, `releaseDate`, `artworkUrl`, `durationMs`, `trackCount`).
2. **SavedSong Entity & Repository (`saved_songs` table)**:
   - Create `SavedSong.java` entity mapped to `@Table(name="saved_songs")`:
     `id` (Long, `@Id @GeneratedValue(strategy=IDENTITY)`), `userId` (Long, `@Column(name="user_id", nullable=false)`), `appleCatalogId` (Long), `title` (String), `artistName` (String), `genre` (String), `releaseDate` (String), `trackCount` (Integer), `durationMs` (Long), `artworkUrl` (String), `userRating` (Integer 1-5), `userNotes` (String), `createdAt` (LocalDateTime), `updatedAt` (LocalDateTime).
   - Create `SavedSongRepository.java` extending `JpaRepository<SavedSong, Long>` with:
     - `List<SavedSong> findByUserId(Long userId)`
     - `Optional<SavedSong> findByIdAndUserId(Long id, Long userId)`
     - `Boolean existsByUserIdAndAppleCatalogId(Long userId, Long appleCatalogId)`
3. **Multi-tenant Library CRUD API (`/api/library`)**:
   - Create `LibraryService.java` & `LibraryController.java`:
     - `POST /api/library`: Accepts `@Valid SaveSongRequest`. Gets current authenticated user email/ID from `SecurityContext`. Saves song linked to authenticated user's `userId`. Returns `SavedSongDto`.
     - `GET /api/library`: Returns array of `SavedSongDto` belonging exclusively to authenticated user (`findByUserId`).
     - `PUT /api/library/{id}`: Accepts `@Valid UpdateSongRequest` (`userRating`, `userNotes`). Enforces multi-tenant isolation via `findByIdAndUserId(id, currentUserId)`. Throws 404 Not Found if song does not belong to user. Updates rating/notes.
     - `DELETE /api/library/{id}`: Enforces multi-tenant isolation via `findByIdAndUserId(id, currentUserId)`. Deletes song. Returns 204 No Content.
4. **AI Song Recommendations API (`/api/recommendations`)**:
   - Create `RecommendationService.java` & `RecommendationController.java`:
     - `GET /api/recommendations`: Fetches authenticated user's saved library.
     - Constructs prompt summarizing user's top genres, artists, and ratings.
     - Queries Gemini API (`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}` or `gemini.api.url` property).
     - Returns `RecommendationResponse` (`recommendations: [ { title, artistName, genre, rationale } ]`).
     - Provides intelligent fallback recommendations if Gemini API key is unconfigured or offline.
5. **Unit & Integration Tests**:
   - Create `LibraryControllerTest.java` and `CatalogControllerTest.java` verifying iTunes search, Library CRUD operations, strict multi-tenant isolation (User A cannot access/update/delete User B's songs), and AI recommendations endpoint.
6. **Execution & Verification**:
   - Run backend test script (`powershell -ExecutionPolicy Bypass -File .\run_tests.ps1` or `.\mvnw.cmd test`) and confirm all tests pass.
7. Deliver progress to `progress.md` and handoff report to `d:\Projects from internships\Music app\.agents\worker_m2_1\handoff.md`.
