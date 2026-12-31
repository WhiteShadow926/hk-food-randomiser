# PROJECT_STATE.md — 小屁孩飯堂 (HK Food Randomiser)

## 1. Status Snapshot
- **Website Name:** 小屁孩飯堂 (*Little Rascal Canteen • HK Food Randomiser*)
- **Current Phase:** **ALL PHASES (0–4) COMPLETE & LIVE IN PRODUCTION**
- **Live Cloud URL:** https://hk-food-randomiser-stage.vercel.app *(Vercel Hobby `$0/month`, HTTP `200` verified)*
- **GitHub Repo URL:** https://github.com/WhiteShadow926/hk-food-randomiser
- **Weekly Rising Stars Workflow:** https://github.com/WhiteShadow926/hk-food-randomiser/actions
- **Supabase Cloud Project:** `ekaghbkmhynohahmhjcw` (`ap-southeast-1`, Free Tier `$0/month`, Organization `Rascal Canteen`)

---

## 2. Completed Tasks
- [x] **Phase 0:** Discovery Interview (`1A, 2A, 3A, 4A, 5A, 6A`), architecture lock-in, `SPEC.md`, and `PROJECT_STATE.md`.
- [x] **Phase 1:** CLI setup (`git`, `gh`, `vercel`), Vite + React + TypeScript + Tailwind CSS v4 scaffold, Cha Chaan Teng Pop-Art shell, GitHub repo, and Vercel Hobby live URL.
- [x] **Phase 2:** Rebranded website to **`小屁孩飯堂`**, custom 10-genre cartoon SVGs + `RascalMascotIcon`, expanded to 50 curated Hong Kong spots across 8 hubs & 10 genres, Rising Stars shelf, and smart filters.
- [x] **Phase 3:** Browser GPS Geolocation (`LocationBar.tsx`) with automatic Wi-Fi/network fallback + 8 HK MTR fallback start pins, live Haversine distances & walking-time badges, distance radius filter (`≤ 1 / 3 / 5 km`) & nearest-first sort, interactive **Leaflet + OpenStreetMap (`FoodMap.tsx`)** with desktop mouse-wheel scroll zoom & mobile two-finger pinch zoom, and one-tap **Google Maps** + **OpenRice** deep links.
- [x] **Phase 4 (Deluxe 扭蛋機 Upgrade):** Replaced the slot machine with a custom Cha Chaan Teng Pop-Art **扭蛋機 (`GachaponMachine.tsx`)** featuring a panoramic glass dome packed with 22 large overlapping two-tone capsules, `720°` mechanical cross-handle crank with shockwave + vortex churn + confetti/sunburst crack-open animation, inline **Craving Scope (`只扭正餐排除甜品飲品酒 / 只扭甜品 / 只扭飲品 / 只扭酒吧 Wine`)**, inline **Location Lock (`鎖定扭蛋地區`)** with direct in-machine GPS / MTR start-pin prompt for instant `1km/3km` activation, **Dual-Engine Live Nearby HK Discovery (`src/services/osmNearby.ts` — Official HK Gov CSDI FEHD Licensed Restaurants primary + staggered 2-tier OpenStreetMap Overpass fallback)** covering all 18 Hong Kong districts within `1km/3km/5km`, and a 2-tab side clipboard (**`機內名單 Active Pool`** synced live with active filters + **`已扭紀錄 Track Record`** with no-repeat exclusion and Clear List).
- [x] **Phase 4 (Cloud Database & Scheduled Pipeline):** Provisioned free **Supabase** Postgres database (`ekaghbkmhynohahmhjcw`), pushed strict RLS schema + rate-limited `record_restaurant_pulse` RPC (`supabase/migrations/20261231000000_init_rising_stars.sql`), seeded all 50 HK spots (`data/restaurants.seed.json`), added in-app **`食過超正 / Loved It`** user pulse buttons, configured GitHub Actions Secrets & Vercel Env Vars, verified live **Weekly Rising Stars Sync** GitHub Action, and redeployed live to Vercel Hobby.

---

## 3. Cloud Infrastructure & Environment Variables (`$0/month`, Zero Local Server)
- **Vercel Hobby (`edi-2404/hk-food-randomiser-stage`):**
  - `VITE_SUPABASE_URL` *(configured for Production, Preview, Development)*
  - `VITE_SUPABASE_ANON_KEY` *(configured for Production, Preview, Development — read-only RLS + pulse RPC only)*
- **GitHub Actions Secrets (`WhiteShadow926/hk-food-randomiser`):**
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY` *(used exclusively by `.github/workflows/refresh-rising-stars.yml` every Monday 10:00 HKT + manual dispatch)*
- **Local NTFS Staging Mirror:** Source files stay clean in `g:\My Drive\CodeEdi\P009_HKFoodSelector` (no `node_modules` on Google Drive); builds, Git, and Vercel deploys run from `%LOCALAPPDATA%\hk-food-randomiser-stage`.

---

## 4. Ongoing Maintenance Guide (Zero Local Server Needed)
- **Add or Edit Hong Kong Restaurants:** Edit `data/restaurants.seed.json` directly on GitHub (or locally and push to `main`), then open **Actions → Weekly Rising Stars Sync → Run workflow** to sync updates into Supabase immediately (or wait for Monday's automatic 10:00 HKT run).
- **Supabase Keep-Alive:** The scheduled Monday GitHub Action queries & upserts `public.restaurants` every 7 days, keeping Rising Stars rankings fresh and helping prevent Supabase Free Tier inactivity pauses.
- **Security Tip:** You can safely delete the temporary `rascal-canteen` CLI setup token at https://supabase.com/dashboard/account/tokens — your live Vercel site and GitHub Action use the project's dedicated API keys.
