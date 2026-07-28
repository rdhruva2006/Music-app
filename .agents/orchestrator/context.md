# Project Context: Music Catalog Insights Platform

## Overview
The Music Catalog Insights Platform is a web app featuring:
1. Spring Boot Java Backend with JWT Auth, PostgreSQL DB, iTunes Search API integration, Gemini API recommendations.
2. Next.js Frontend with App Router, Tailwind CSS, Recharts/Chart.js analytics dashboard.
3. Multi-tenant user library isolation.
4. Deployment to live services + GitHub repo with comprehensive README.md.

## Decisions & Guidelines
1. **Directory Structure**:
   - Backend in `backend/` directory.
   - Frontend in `frontend/` directory.
   - E2E tests in `e2e/` directory.
   - Agent state/metadata in `.agents/` directory.
2. **Integrity Mode**:
   - Strictly enforced. All code implementations must be real, fully working, and verified by Forensic Auditor.
3. **Database**:
   - PostgreSQL scheme with `users` and `saved_songs` tables.
   - Field names aligned with R1 requirements: `id`, `user_id`, `apple_catalog_id`, `title`, `artist_name`, `genre`, `release_date`, `track_count`, `duration_ms`, `artwork_url`, `user_rating`, `user_notes`, `created_at`, `updated_at`.
4. **AI Recommendations**:
   - Gemini API integration with prompt summarizing user's library taste and requesting relevant song suggestions.
