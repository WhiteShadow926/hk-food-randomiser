# PROJECT_STATE.md — 小屁孩飯堂 (HK Food Randomiser)

## 1. Status Snapshot
- **Website Name:** 小屁孩飯堂 (*Little Rascal Canteen • HK Food Randomiser*)
- **Current Phase:** Phase 3 Complete — Ready for **Phase 4 (Supabase Free Tier Cloud Database, "Tried & Loved Recently" User Pulse & Scheduled GitHub Actions Rising Stars Pipeline)**
- **Live Cloud URL:** https://hk-food-randomiser-stage.vercel.app *(Vercel Hobby `$0/month`)*
- **GitHub Repo URL:** https://github.com/WhiteShadow926/hk-food-randomiser

---

## 2. Completed Tasks
- [x] **Phase 0:** Completed Discovery Interview (`1A, 2A, 3A, 4A, 5A, 6A`), environment audit, and created `SPEC.md` + `PROJECT_STATE.md`.
- [x] **Phase 1:** Installed CLI tooling, scaffolded Vite + React + TypeScript + Tailwind CSS v4 shell, pushed `main` to GitHub, and deployed live on Vercel Hobby.
- [x] **Phase 2:** Rebranded website to **`小屁孩飯堂`**, built 10-genre cartoon SVGs + `RascalMascotIcon`, animated 3-reel `SlotMachine` (Genre vs. Spot/Dish modes), expanded to 50 curated HK spots, added Rising Stars shelf and smart filters.
- [x] **Phase 3:** Installed `leaflet@1.9.4` + `@types/leaflet` (free mapping stack, zero billing/API key).
- [x] **Phase 3:** Added browser **GPS Geolocation pinpointing** (`LocationBar.tsx`) with 1-tap Hong Kong MTR hub fallback pins, real-time **Haversine distance & walking-time badges** (`src/utils/geo.ts`), **Distance Radius filters (`≤ 1 km`, `≤ 3 km`, `≤ 5 km`)**, and **Nearest-First (`由近至遠`)** sorting.
- [x] **Phase 3:** Built interactive Cha Chaan Teng Pop-Art **Leaflet + OpenStreetMap map (`FoodMap.tsx`)** synced bidirectionally with the 3-reel Slot Machine and cards, plus one-tap **`Google Maps 帶路`** and language-aware **`OpenRice 訂座 / 詳情`** deep links (`src/utils/links.ts`).
- [x] **Phase 3:** Verified `tsc --noEmit && vite build` (`568ms`), pushed to GitHub, and deployed live on Vercel Hobby.

---

## 3. Local Environment, Accounts & Workflow Notes
- **Google Drive Virtual FS Workaround:** Canonical source files live in `g:\My Drive\CodeEdi\P009_HKFoodSelector` (kept clean of `node_modules/`). Builds, Git operations, and Vercel deploys run from the local NTFS mirror `%LOCALAPPDATA%\hk-food-randomiser-stage` synced via `robocopy /MIR /XD node_modules dist .git .vercel`.
- **Windows PowerShell 5.1:** Invoke `npm.cmd` and `vercel.cmd` (ExecutionPolicy blocks `.ps1` shims). Push using explicit `gh.exe auth git-credential` helper.
- **Accounts Connected:**
  - GitHub CLI authenticated as `WhiteShadow926`.
  - Vercel CLI authenticated as `pakedi926926-3158` (Hobby plan, `$0/month`, no credit card).
- **Environment Variables Needed for Phase 4:**
  - Free **Supabase** account/project (`$0/month`, no credit card required).
  - **Vercel Environment Variables (Public Frontend):** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
  - **GitHub Actions Repository Secrets (Server-side Weekly Cron):** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.

---

## 4. Exact Instructions for Next Phase (Phase 4)
1. **Create Free Supabase Project & Schema (`supabase/schema.sql`):**
   - Design Postgres tables (`restaurants`, `restaurant_pulses`) with strict Row-Level Security (RLS): public `SELECT` on `restaurants`, rate-safe anonymous `INSERT` on `restaurant_pulses` (*"Tried & Loved Recently"* / `最近試過超正` tap), and server-only updates to `restaurants` via `service_role`.
2. **Curated Seed & Scoring Script (`data/restaurants.seed.json` + `scripts/sync-rising-stars.mjs`):**
   - Move the 50 curated spots into a clean JSON seed snapshot (`data/restaurants.seed.json`) so curated additions/updates happen via Git PRs/commits with zero scraping.
   - Build a compliant Node.js sync script that upserts curated spots into Supabase, aggregates 7-day & 30-day positive pulse momentum + baseline rating growth, and refreshes `rising_score` + `is_rising_star` rankings.
3. **Scheduled Weekly GitHub Actions Workflow (`.github/workflows/refresh-rising-stars.yml`):**
   - Schedule weekly cron (`cron: '0 2 * * 1'` — Mondays 10:00 HKT) + manual `workflow_dispatch` trigger using GitHub Actions Secrets (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`).
4. **Frontend Cloud Sync & "Tried & Loved Recently" Pulse (`@supabase/supabase-js`):**
   - Install `@supabase/supabase-js` on NTFS stage (gracefully falling back to local curated data if env vars aren't set yet so the site never breaks).
   - Add an interactive cartoon **"👍 最近試過好正！ / Tried & Loved!"** pulse button (with localStorage per-spot cooldown) on Order Tickets & Restaurant Cards that feeds real-time momentum into Supabase and displays live Rising Stars badges.
5. **Configure Secrets, Deploy & Verify:** Add `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` to Vercel, add `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` to GitHub Secrets, run the GitHub Action once via `gh workflow run`, deploy live via `vercel.cmd deploy --prod --yes`, verify live cloud read/write, and update `PROJECT_STATE.md`.
