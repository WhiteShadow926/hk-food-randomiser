# PROJECT_STATE.md — HK Food Randomiser

## 1. Status Snapshot
- **Current Phase:** Phase 0 Complete — Ready for **Phase 1 (Scaffold + Live Cloud URL First)**
- **Live Cloud URL:** `Pending — To be deployed on Vercel Hobby in Phase 1`
- **GitHub Repo URL:** `Pending — To be created in Phase 1`

---

## 2. Completed Tasks
- [x] **Phase 0:** Completed Discovery Interview and locked in all choices (`1A, 2A, 3A, 4A, 5A, 6A`).
- [x] **Phase 0:** Audited local Windows workspace (`g:\My Drive\CodeEdi\P009_HKFoodSelector`): `Node.js v24.21.0`, `npm`, and `winget` are installed; `git`, `gh`, and `vercel` CLIs are not yet installed.
- [x] **Phase 0:** Selected **Vite + React + TypeScript + Tailwind CSS** for smooth Leaflet/animation performance and Google Drive (`G:\My Drive`) compatibility.
- [x] **Phase 0:** Created `SPEC.md` and `PROJECT_STATE.md`.

---

## 3. Required Accounts, Tools & Environment Variables

### Needed for Phase 1 (Immediate)
- **Accounts:** Free **GitHub** account and free **Vercel Hobby** account (`$0/month`, no credit card required).
- **Local CLI Setup:** Install `git` (and optionally `gh` GitHub CLI via `winget`, plus `npx vercel`) during Phase 1 so we can push the repository and publish the live Vercel URL.
- **Environment Variables (Phases 1–3):** None required (`0` secrets needed).

### Needed for Phase 4 (Later — Do Not Block Phase 1)
- **Account:** Free **Supabase** account/project.
- **Vercel Frontend Env Vars:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- **GitHub Actions Repository Secrets:** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.

---

## 4. Exact Instructions for Next Phase (Phase 1)
1. **Git & Tooling Setup:** Install/verify `git` (and `gh` via `winget install --id Git.Git -e` / `winget install --id GitHub.cli -e` with user approval) and create `.gitignore` excluding `node_modules`, `dist`, `.vercel`, and `.env*`.
2. **Project Scaffold:** Initialize a **Vite + React + TypeScript + Tailwind CSS** project in `g:\My Drive\CodeEdi\P009_HKFoodSelector` and add `vercel.json` for SPA routing.
3. **Phase 1 UI Shell:** Implement the initial **HK Cha Chaan Teng Pop-Art** layout featuring the instant `繁 / EN` bilingual toggle, starter curated HK restaurant cards, and a working one-click quick randomiser preview.
4. **Build Verification:** Run `npm run build` and verify zero TypeScript or Vite bundling errors.
5. **GitHub & Live Deployment:** Initialize the Git repo, push to GitHub, connect/deploy to **Vercel Hobby** (`npx vercel --prod` or Vercel GitHub import), confirm the public HTTPS URL loads cleanly, record the live URL and repo URL in `PROJECT_STATE.md`, and stop for Phase 2 confirmation.
