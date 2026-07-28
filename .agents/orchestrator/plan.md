# Orchestration Plan: Music Catalog Insights Platform

## Project Summary
Build an end-to-end web application (Music Catalog Insights Platform) using Spring Boot (Java), PostgreSQL, Next.js (App Router), Recharts/Chart.js, iTunes API, and Gemini API.

## Decomposition & Milestones

### Track 1: E2E Testing Suite (Parallel)
- **Sub-orchestrator**: E2E Testing Track
- **Objective**: Create opaque-box E2E test suite covering Tier 1 (Feature Coverage), Tier 2 (Boundary & Corner Cases), Tier 3 (Cross-Feature Combinations), Tier 4 (Real-World Scenarios). Publish `TEST_READY.md`.

### Track 2: Product Implementation
1. **Milestone 1: Backend Infrastructure & Authentication**
   - Initialize Java/Spring Boot backend project.
   - Configure PostgreSQL connection (via Docker or local/embedded config).
   - Implement `User` entity, `UserRepository`, Spring Security & JWT authentication filter.
   - Implement `/api/auth/register` and `/api/auth/login`.
   - Implement GlobalExceptionHandler and DTO input validation.
   - Verify unit/integration tests for authentication.

2. **Milestone 2: iTunes Integration & Library CRUD**
   - Implement iTunes Search API integration service (`/api/catalog/search`).
   - Implement `SavedSong` entity with fields: `id`, `user_id`, `apple_catalog_id`, `title`, `artist_name`, `genre`, `release_date`, `track_count`, `duration_ms`, `artwork_url`, `user_rating`, `user_notes`, `created_at`, `updated_at`.
   - Implement multi-tenant isolation enforcing `user_id = current_user`.
   - Implement Library CRUD endpoints (`POST /api/library`, `GET /api/library`, `PUT /api/library/{id}`, `DELETE /api/library/{id}`).
   - Verify unit/integration tests for catalog search and library CRUD.

3. **Milestone 3: AI Recommendations API**
   - Integrate Gemini API client in Spring Boot.
   - Create recommendation service querying Gemini API with user's saved library context.
   - Implement `/api/recommendations` endpoint returning structured recommendations.
   - Implement fallbacks and error handling.

4. **Milestone 4: Next.js Frontend UI & Auth/Catalog/Library Pages**
   - Initialize Next.js (App Router) project with Tailwind CSS / standard UI library.
   - Build Authentication pages (Login / Register) with JWT token storage.
   - Build Search page with iTunes search, results display, and "Add to Library" action.
   - Build Library page displaying saved songs, rating/notes edit dialog, and delete action.
   - Connect frontend to backend REST APIs.

5. **Milestone 5: Analytics Dashboard & AI Recommendation UI**
   - Integrate Recharts or Chart.js in Next.js.
   - Create 4 distinct charts:
     1. Genre Distribution (Pie/Donut chart)
     2. Release Year Breakdown (Bar chart / Histogram)
     3. User Rating Distribution (Bar chart)
     4. Song Duration vs Track Count / Popularity metrics (Line/Scatter chart)
   - Create AI Recommendations tab/page displaying recommendations from backend API.

6. **Milestone 6: Final Milestone — E2E Test Pass, Documentation, GitHub & Deployment**
   - Phase 1: Run E2E test suite against full application. Fix any failing tiers.
   - Phase 2: Adversarial Coverage Hardening (Tier 5) with Challenger.
   - Create comprehensive `README.md` containing setup instructions, entity choice reasoning (Songs), database schema, AI feature explanation, and trade-offs.
   - GitHub Repository Setup & Git commit history.
   - Live Deployment of frontend and backend.

## Subagent Dispatch Strategy
- Each milestone is delegated to a subagent team following the Project Orchestration Pattern (Explorer -> Worker -> Reviewer -> Challenger -> Auditor loop).
- Maximum concurrent subagents monitored.
- Self-succession managed if spawn count exceeds 16.
