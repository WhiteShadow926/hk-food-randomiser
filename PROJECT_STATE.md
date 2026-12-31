# PROJECT_STATE.md — 小屁孩飯堂 (HK Food Randomiser)

## 1. Status Snapshot
- **Website Name:** 小屁孩飯堂 (*Little Rascal Canteen • HK Food Randomiser*)
- **Current Phase:** Phase 2 Complete — Ready for **Phase 3 (Browser GPS Pinpointing, Distance Sorting, Leaflet + OpenStreetMap Map View & One-Tap Google Maps / OpenRice Links)**
- **Live Cloud URL:** https://hk-food-randomiser-stage.vercel.app *(Vercel Hobby `$0/month`)*
- **GitHub Repo URL:** https://github.com/WhiteShadow926/hk-food-randomiser

---

## 2. Completed Tasks
- [x] **Phase 0:** Completed Discovery Interview (`1A, 2A, 3A, 4A, 5A, 6A`), environment audit, and created `SPEC.md` + `PROJECT_STATE.md`.
- [x] **Phase 1:** Installed CLI tooling, scaffolded Vite + React + TypeScript + Tailwind CSS v4 shell, pushed `main` to GitHub, and deployed live on Vercel Hobby.
- [x] **Phase 2:** Rebranded the entire website, `<title>`, mascot logo, `SPEC.md`, and bilingual UI to **`小屁孩飯堂`** with a custom cartoon `RascalMascotIcon` and 10 unique Cha Chaan Teng Pop-Art SVG icons (one per HK genre).
- [x] **Phase 2:** Built the animated **3-Reel Cartoon Food Slot Switcher (`SlotMachine.tsx`)** with staggered reel deceleration (`660ms` → `1040ms` → `1420ms`), **Dual Mode (`揀菜式` Genre Mode vs. `直接揀餐廳` Spot/Dish Mode)**, and zero-match filter guardrails.
- [x] **Phase 2:** Expanded the curated Hong Kong dataset to **50 authentic bilingual spots** (10 genres × 5 spots across all 8 hubs with real HK coordinates, OpenRice booking flags, and Rising Stars metadata), added the **`小屁孩人氣急升榜` (Rising Stars Shelf)**, and shipped interactive **District, Genre, Price, Booking, and Rising Stars filters**.
- [x] **Phase 2:** Verified `tsc --noEmit && vite build` (`485ms`), pushed to GitHub, and deployed live to Vercel Hobby.

---

## 3. Local Environment, Accounts & Workflow Notes
- **Google Drive Virtual FS Workaround:** Canonical source files live in `g:\My Drive\CodeEdi\P009_HKFoodSelector` (kept clean of `node_modules/`). Builds, Git operations, and Vercel deploys run from the local NTFS mirror `%LOCALAPPDATA%\hk-food-randomiser-stage` synced via `robocopy /MIR /XD node_modules dist .git .vercel`.
- **Windows PowerShell 5.1:** Invoke `npm.cmd` and `vercel.cmd` (ExecutionPolicy blocks `.ps1` shims). Push using explicit `gh.exe auth git-credential` helper.
- **Accounts Connected:**
  - GitHub CLI authenticated as `WhiteShadow926`.
  - Vercel CLI authenticated as `pakedi926926-3158` (Hobby plan, `$0/month`, no credit card).
- **Environment Variables:**
  - Phases 1–3: None required (`0` secrets).
  - Phase 4 (Later): Supabase Free Tier (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` in Vercel; `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` in GitHub Actions Secrets).

---

## 4. Exact Instructions for Next Phase (Phase 3)
1. **Install Free Mapping Libraries on NTFS Stage:** Install `leaflet`, `react-leaflet`, and `@types/leaflet` inside `%LOCALAPPDATA%\hk-food-randomiser-stage` using `npm.cmd install`, and copy the updated `package.json` + `package-lock.json` back to `g:\My Drive\CodeEdi\P009_HKFoodSelector`.
2. **Browser GPS Pinpointing & Haversine Distance (`src/utils/geo.ts`):**
   - Add a one-tap `"📍 搵我附近美食 / Use My Location"` button using `navigator.geolocation.getCurrentPosition` (with clear permission-denied / fallback handling for desktop or non-HK users).
   - Compute real-time Haversine distance (`km` / `m`) to all 50 spots, display distance badges on cards & order tickets, add a **Distance Radius filter** (e.g., `Any`, `≤ 1 km`, `≤ 3 km`, `≤ 5 km`) and **"Sort by Nearest" (`由近至遠`)** toggle.
3. **Interactive Leaflet + OpenStreetMap Map View (`src/components/FoodMap.tsx`):**
   - Render a Cha Chaan Teng-styled **List / Map toggle** (or collapsible interactive map panel) using free **OpenStreetMap** tiles (`$0`, no billing/API key) showing user GPS pin + custom pop-art markers for filtered HK spots with bilingual popups and spotlight selection.
4. **One-Tap Google Maps Navigation & OpenRice Booking Deep Links:**
   - Add a chunky **`🗺️ Google Maps 帶路 / Open in Google Maps`** button (`https://www.google.com/maps/search/?api=1&query=...`) alongside the direct **OpenRice** restaurant/booking button on every winner ticket, map popup, and restaurant card.
5. **Verify & Deploy:** Sync to `%LOCALAPPDATA%\hk-food-randomiser-stage`, verify `npm.cmd run build`, push to GitHub, deploy live via `vercel.cmd deploy --prod --yes`, verify HTTP `200`, update `PROJECT_STATE.md`, and stop for Phase 4 confirmation.
