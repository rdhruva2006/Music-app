## 2026-07-28T16:05:13Z
<USER_REQUEST>
You are a Worker subagent tasked with implementing Milestone 4 (Next.js Frontend & UI Pages) and Milestone 5 (Analytics Dashboard with 4 distinct charts & AI Recommendations UI) for the Music Catalog Insights Platform.

Working directory for agent metadata: d:\Projects from internships\Music app\.agents\worker_m4_1
Project root directory: d:\Projects from internships\Music app
Target frontend path: d:\Projects from internships\Music app\frontend
Scope document: d:\Projects from internships\Music app\.agents\orchestrator\PROJECT.md
Original Request: d:\Projects from internships\Music app\.agents\orchestrator\ORIGINAL_REQUEST.md

Tasks:
1. Scaffold Next.js App Router project in `d:\Projects from internships\Music app\frontend`:
   - `package.json`: Next.js 14/15, React 18/19, `recharts` (or `chart.js` & `react-chartjs-2`), `lucide-react`, `tailwindcss`, `postcss`, `autoprefixer`. Include scripts: `dev`, `build`, `start`.
   - Configuration: `next.config.js` (remote image domains for iTunes artwork `is1-ssl.mzstatic.com`), `tailwind.config.js`, `postcss.config.js`, `src/app/globals.css`.
2. Auth Context & API Infrastructure (`src/lib/`):
   - `api.ts`: API client routing requests to backend URL (default `http://localhost:8080`, configurable via `NEXT_PUBLIC_API_URL`), attaches `Authorization: Bearer <token>` header from `localStorage`.
   - `AuthContext.tsx`: React Context providing `user`, `token`, `login`, `register`, `logout`, `isAuthenticated`, `isLoading`.
3. Layout & Navigation Components (`src/components/`):
   - `Navbar.tsx`: Header navigation bar with brand logo, Search, Library, Analytics, AI Recommendations links, user email badge, and Logout button.
   - `SongCard.tsx`: Card component displaying song artwork image, title, artist, genre, release date, track duration, star rating display, personal notes, and action buttons.
   - `SaveSongModal.tsx` / `EditSongModal.tsx`: Dialog for assigning rating (1-5 stars) and personal notes when saving or updating a song.
   - `LoadingSpinner.tsx` & `EmptyState.tsx`: Reusable UI components for loading states and empty library states.
4. UI Pages (`src/app/`):
   - `/login` & `/register`: Clean authentication forms with error handling and automatic navigation to `/search`.
   - `/search`: iTunes catalog search page with live search input, loading skeleton, search result grid, and "Save to Library" action modal.
   - `/library`: User's saved music library page displaying saved songs from `/api/library`, edit rating/notes modal, delete song confirmation, and genre/rating filter options.
   - `/analytics`: Analytics Dashboard rendering **at least 4 distinct charts** using Recharts:
     1. **Genre Distribution** (Pie/Donut Chart)
     2. **Release Year Breakdown** (Bar Chart / Histogram)
     3. **User Rating Breakdown** (Bar Chart)
     4. **Song Duration / Track Metrics** (Line or Bar Chart)
   - `/recommendations`: AI Song Recommendations page displaying Gemini-generated recommendations from `/api/recommendations`, showing rationale, genre tag, and quick search button.
5. Verification:
   - Execute Next.js build (`npm run build` in `frontend/`) and ensure 0 compilation or build errors.
6. Progress & Handoff:
   - Update `d:\Projects from internships\Music app\.agents\worker_m4_1\progress.md` with progress.
   - Deliver handoff report to `d:\Projects from internships\Music app\.agents\worker_m4_1\handoff.md`.

MANDATORY INTEGRITY WARNING: DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A Forensic Auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.
</USER_REQUEST>
