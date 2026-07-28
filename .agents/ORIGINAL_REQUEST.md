# Original User Request

## Initial Request — 2026-07-28T10:00:38Z

# Teamwork Project Prompt — Draft

> Status: Launched
> Goal: Craft prompt → get user approval → delegate to teamwork_preview

Build an end-to-end web application (Music Catalog Insights Platform) that lets a user search the iTunes public music catalog for songs, save selected items into their personal library, view analytics on that library, and get AI-generated song recommendations.

Working directory: d:\Projects from internships\Music app
Integrity mode: development

## Requirements

### R1. Core Catalog and Library
The platform must allow users to search the iTunes catalog specifically for songs (using the iTunes Search API). Users can save (POST) songs to their personal library stored in a PostgreSQL database. The database must isolate each user's library (multi-tenant), ensuring a user can only access their own saved songs. The library must support all CRUD operations (create/save, view, update rating/notes, delete). The REST API must implement centralized error handling and input validation.

### R2. Analytics Dashboard
The application must feature a dashboard displaying at least 4 distinct charts (e.g., Bar, Pie/Donut, Line, Histogram, Releases by Year) analyzing the data within the user's saved library. Use a standard charting library (e.g., Recharts or Chart.js).

### R3. AI Recommendations
The platform must include an AI-powered feature that provides song recommendations based on the contents of the user's saved library, implemented using the Gemini API.

### R4. Technology Stack
The backend must use Java/Spring Boot to expose REST APIs with JWT authentication. The frontend must use Next.js (App Router).

### R5. Deliverables & Deployment
The final product must be deployed live (e.g., frontend on Vercel/Netlify, backend on Render/Railway/AWS). The codebase must be hosted in a GitHub repository containing a comprehensive README. The README must include setup instructions, entity choice (Songs) + reasoning, schema details, an explanation of the AI feature, and trade-offs.

## Acceptance Criteria

### API and Database
- [ ] A programmatic test or script successfully authenticates (JWT), searches the iTunes API via the backend, and performs full CRUD operations on the library endpoints.
- [ ] Centralized error handling and input validation are active on all REST endpoints.
- [ ] The PostgreSQL database correctly stores the required fields (id, user_id, apple_catalog_id, title, artist_name, genre, release_date, track_count/duration, artwork_url, user_rating, user_notes, created_at, updated_at), and properly isolates data per user.

### Frontend UI
- [ ] The Next.js frontend successfully renders a Search page, a Library page, and an Analytics dashboard (using Recharts/Chart.js).
- [ ] The UI gracefully handles loading states and empty library states.

### Analytics and AI
- [ ] The Analytics dashboard accurately renders at least 4 charts populated with the user's library data.
- [ ] The AI feature successfully uses the Gemini API to return song recommendations relevant to the user's library.

### Deployment & Deliverables
- [ ] Both frontend and backend are successfully deployed and accessible via public URLs.
- [ ] A README.md exists with all required sections: setup, entity choice + reasoning, schema, AI feature explanation, and trade-offs.
