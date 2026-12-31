# PROJECT_STATE.md — HK Food Randomiser

## 1. Status Snapshot
- **Current Phase:** Phase 1 Complete — Ready for **Phase 2 (Full Cartoon Polish, 3-Reel Animated Food Slot Switcher, ~50 HK Spots & Smart Filters)**
- **Live Cloud URL:** https://hk-food-randomiser-stage.vercel.app *(HTTP 200 verified, Vercel Hobby `$0/month`)*
- **GitHub Repo URL:** https://github.com/WhiteShadow926/hk-food-randomiser

---

## 2. Completed Tasks
- [x] **Phase 0:** Completed Discovery Interview (`1A, 2A, 3A, 4A, 5A, 6A`), environment audit, and created `SPEC.md` + `PROJECT_STATE.md`.
- [x] **Phase 1:** Installed `git` (`C:\Program Files\Git\cmd\git.exe`), `gh` (`%LOCALAPPDATA%\Programs\gh\bin\gh.exe`), and `vercel` (`%APPDATA%\npm\vercel.cmd`).
- [x] **Phase 1:** Scaffolded **Vite + React + TypeScript + Tailwind CSS v4** app with **HK Cha Chaan Teng Pop-Art** UI shell, custom bold-outlined HK food SVGs, instant `繁 / EN` bilingual toggle, quick randomiser preview, and 12 curated starter HK spots.
- [x] **Phase 1:** Verified `npm.cmd run build` (`tsc --noEmit && vite build`) passes cleanly with zero errors.
- [x] **Phase 1:** Pushed `main` to public GitHub repo and deployed live production URL on **Vercel Hobby** (verified public HTTP `200`).

---

## 3. Local Environment, Accounts & Workflow Notes
- **Google Drive Virtual FS Workaround:** Canonical source files live in `g:\My Drive\CodeEdi\P009_HKFoodSelector` (kept clean of `node_modules/` so Google Drive never hits `TAR_ENTRY_ERROR` or sync bloat). Builds, Git operations, and Vercel deploys run from the local NTFS mirror `%LOCALAPPDATA%\hk-food-randomiser-stage` synced via `robocopy /MIR /XD node_modules dist .git .vercel`.
- **Windows PowerShell 5.1:** Invoke `npm.cmd` and `vercel.cmd` (ExecutionPolicy blocks `.ps1` shims).
- **Accounts Connected:**
  - GitHub CLI authenticated as `WhiteShadow926`.
  - Vercel CLI authenticated as `pakedi926926-3158` (Hobby plan, `$0/month`, no credit card).
  - *Optional:* Adding a GitHub Login Connection in Vercel Account Settings enables auto-deploy on `git push` (or run `vercel.cmd deploy --prod --yes` from `%LOCALAPPDATA%\hk-food-randomiser-stage`).
- **Environment Variables:**
  - Phases 1–3: None required (`0` secrets).
  - Phase 4 (Later): Supabase Free Tier (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` in Vercel; `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` in GitHub Actions Secrets).

---

## 4. Exact Instructions for Next Phase (Phase 2)
1. **Expand Starter Dataset (~50 Spots):** Grow `src/data/mockRestaurants.ts` into a rich ~50-spot curated Hong Kong dataset across all 8 locked-in foodie hubs and 10 HK genres (preserving bilingual Traditional Chinese + English restaurant & signature dish names, compliant OpenRice direct links, price tiers, booking flags, and Rising Stars metadata).
2. **Build Animated 3-Reel Food Slot Switcher (`3A`):**
   - Implement staggered-deceleration 3-reel cartoon food slot reels with springy landing bounce and celebratory diner flair.
   - Add **Dual Mode Toggle:**
     - **Genre Mode (`揀菜式` / Pick Genre):** Spins a cuisine craving first, then reveals top matching spots (with quick-pick inside that genre).
     - **Spot/Dish Mode (`直接揀餐廳` / Pick Spot & Dish):** Lands directly on a specific restaurant + signature dish matching active filters.
3. **Add HK Smart Filters & Rising Stars Shelf:**
   - Interactive cartoon filter pills for **District** (8 hubs), **Price Tier** (`<$50`, `$50–$100`, `$101–$200`, `$201+`), **Genre** (10 genres), and **OpenRice Online Booking Only** toggle, plus a dedicated **"Rising Stars" (`人氣急升`)** highlight shelf and empty-filter fallback state.
4. **Full Cha Chaan Teng Pop-Art Polish:** Add extra custom cartoon SVG food icons covering all 10 genres, tactile soundless micro-animations, and responsive mobile polish.
5. **Verify & Deploy:** Sync to `%LOCALAPPDATA%\hk-food-randomiser-stage`, run `npm.cmd run build`, commit & push to GitHub, deploy live via `vercel.cmd deploy --prod --yes`, verify HTTP `200`, update `PROJECT_STATE.md`, and stop for Phase 3 confirmation.
