# SPEC.md — 小屁孩飯堂 (HK Food Randomiser)

## 1. Overview & Website Name
- **Website Name:** 小屁孩飯堂 (*Little Rascal Canteen • HK Food Randomiser*)
- **Goal:** A free, 24/7 cloud-hosted web application helping Hong Kong users decide what to eat each day with a lively cartoon UI, one-click food randomiser, location-aware map, and compliant OpenRice integration.

---

## 2. Locked-In Product & Design Decisions (Discovery `1A–5A`)

### Visual Style (`1A` — HK Cha Chaan Teng Pop-Art)
- Bold dark comic ink outlines (`2–3px` borders) paired with crisp hard offset drop shadows.
- Tactile chunky buttons and vibrant HK diner palette:
  - Milk-tea cream surface: `#FFF8E7`
  - Neon signboard red: `#EF4444`
  - Mosaic tile jade: `#10B981`
  - Pineapple-bun / egg-tart yellow: `#FACC15`
- Playful custom SVG/cartoon HK food illustrations (pineapple bun, siu mai, roast goose, milk tea, cart noodles, hotpot).

### Language & Naming (`2A` — Instant `繁 / EN` Bilingual Toggle)
- One-tap header toggle switching all UI labels between natural HK Traditional Chinese / Cantonese food terms (`茶餐廳`, `點心`, `燒味`, `車仔麵`, `打邊爐`, `糖水`) and English.
- Restaurant cards **always** display both Traditional Chinese and English restaurant & signature dish names for easy street-sign recognition.

### Randomiser Mechanic (Upgraded in Phase 4 — Deluxe Cha Chaan Teng Pop-Art 扭蛋機 / Gachapon Capsule Machine)
- Custom Cha Chaan Teng Pop-Art **扭蛋機 (Gachapon Capsule Machine)** with a golden-crowned panoramic glass dome packed edge-to-edge with 22 large overlapping two-tone cartoon food capsules, a `720°` double-turn mechanical cross-handle crank (`扭蛋旋鈕`), glowing exit chute drop (`出蛋口`), and comic confetti + sunburst crack-open reveal.
- **Inline Craving Scope (`扭蛋飲食範圍`):** One-tap mode pills right on the machine to roll **Everything (`全部類型`)**, **Meals Only (`只扭正餐` — strictly excludes Dessert, Drinks & Bar/Wine for breakfast/lunch/dinner)**, **Desserts Only (`只扭甜品/糖水`)**, **Drinks Shops Only (`只扭手搖/飲品店`)**, or **Bar & Wine Only (`只扭酒吧/Wine`)**.
- **Inline Location Lock (`鎖定扭蛋地區`):** One-tap district or nearby GPS radius (`≤1km` / `≤3km`) locking directly on the machine.
- **Side-by-Side Track Record (`扭蛋紀錄單`) + No-Repeat Exclusion:** Displays rolled items right beside the machine with `localStorage` persistence, per-item return (`×`), and one-tap **`清空紀錄 / Clear List`** — anything in the Track Record is strictly excluded from future randomiser rolls until cleared.
- **Genre Capsule Mode (`扭菜式蛋` / Genre Capsule):** Dispenses and cracks open a cuisine craving capsule, then surfaces un-rolled matching HK spots (with one-tap spot roll inside that genre).
- **Spot/Dish Capsule Mode (`直接扭餐廳` / Restaurant Capsule):** Cracks open a specific Hong Kong restaurant + signature dish capsule respecting all active filters and Track Record exclusions.

### Starter HK Dataset Scope (`4A` — ~50 Curated Spots, 8 Hubs, 10 Genres)
- **8 High-Density Foodie & Lunch Hubs:**
  1. Central / Sheung Wan (`中環 / 上環`)
  2. Wan Chai (`灣仔`)
  3. Causeway Bay (`銅鑼灣`)
  4. Tsim Sha Tsui / Jordan (`尖沙咀 / 佐敦`)
  5. Mong Kok / Prince Edward (`旺角 / 太子`)
  6. Sham Shui Po (`深水埗`)
  7. Kwun Tong (`觀塘`)
  8. Sha Tin (`沙田`)
- **10 Core HK Genres:**
  - Cha Chaan Teng (`茶餐廳`), Dim Sum (`點心`), Siu Mei / Roast Meats (`燒味`), Noodles / Cart Noodles (`粉麵 / 車仔麵`), Hotpot (`火鍋 / 打邊爐`), Japanese / Ramen (`日本菜 / 拉麵`), Thai (`泰國菜`), Taiwanese (`台灣菜`), Cafe / Western (`西式 / Cafe`), Tong Sui / Dessert (`糖水 / 甜品`).

### Smart Filters & Highlights
- Filter by **District**, **Price Tier** (`<$50`, `$50–$100`, `$101–$200`, `$201+` HKD), **Distance from GPS**, and **OpenRice Online Booking** availability.
- Highlighted **"Rising Stars" (`人氣急升`)** shelf featuring top-rated spots with strong recent positive momentum.

---

## 3. Locked-In Technical Architecture (`$0/month`, Zero Credit Card, Zero Local Server)

| Layer | Technology | Rationale |
|---|---|---|
| **Frontend** | **Vite + React + TypeScript + Tailwind CSS** | Zero-friction client-side Leaflet rendering, smooth 60fps slot animations, zero serverless cold starts/quotas, and avoids `.next` file-lock collisions on Google Drive (`G:\My Drive`). |
| **Cloud Hosting** | **Vercel Hobby** (`$0/month`, no credit card) | 24/7 static/SPA hosting auto-deployed from GitHub `main`. |
| **Location & Map** *(Phase 3)* | **Browser Geolocation API** + TypeScript **Haversine** distance + **Leaflet & OpenStreetMap** | 100% free with zero API keys or billing account; paired with one-tap `"Open in Google Maps"` links (`https://www.google.com/maps/search/?api=1&query=...`). |
| **OpenRice Compliance** | Direct outbound deep links + `hasOpenRiceBooking` flag | **Strict zero-scraping rule:** links straight to OpenRice restaurant and booking pages without ever scraping OpenRice. |
| **Rising Stars Pipeline** *(Phase 4, `5A`)* | **Supabase Free Tier** + **GitHub Actions** weekly cron | Curated `data/restaurants.seed.json` snapshots + lightweight anonymous *"Tried & Loved Recently"* pulse taps in Supabase (protected via Row-Level Security so anonymous users can read restaurants and submit pulses without mutating restaurant rows). Weekly GitHub Actions job (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` in repo secrets) syncs curated updates and recalculates 7/30-day momentum rankings. |

---

## 4. Phased Delivery Roadmap
- **Phase 0:** Discovery Interview & checkpoint files (`SPEC.md`, `PROJECT_STATE.md`).
- **Phase 1 (Top Priority):** Scaffold Vite + React + TS + Tailwind app, build basic Cha Chaan Teng Pop-Art shell with bilingual toggle & starter HK data, set up GitHub repo, and deploy live to Vercel Hobby.
- **Phase 2:** Full Cha Chaan Teng Pop-Art polish, animated 3-reel food slot randomiser (Genre + Spot/Dish modes), ~50-spot curated HK dataset, and district / price / OpenRice booking filters.
- **Phase 3:** Browser GPS pinpointing, live Haversine distance sorting, interactive Leaflet + OpenStreetMap map view, and one-tap OpenRice & Google Maps links.
- **Phase 4:** Supabase Free Tier database + RLS, in-app *"Tried & Loved Recently"* pulse feature, Rising Stars shelf, and weekly GitHub Actions sync/scoring workflow.
