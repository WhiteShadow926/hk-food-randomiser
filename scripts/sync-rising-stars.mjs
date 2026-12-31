import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/+$/, '');
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.');
  process.exit(1);
}

const headers = {
  apikey: SUPABASE_SERVICE_ROLE_KEY,
  Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
  'Content-Type': 'application/json',
};

async function fetchRecentPulses() {
  const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const url = `${SUPABASE_URL}/rest/v1/restaurant_pulses?select=restaurant_id,created_at&created_at=gte.${encodeURIComponent(since30d)}&limit=10000`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Failed to fetch pulses (${res.status}): ${body}`);
  }
  return res.json();
}

async function main() {
  const seedPath = resolve(process.cwd(), 'data', 'restaurants.seed.json');
  const raw = await readFile(seedPath, 'utf8');
  const seedRestaurants = JSON.parse(raw);

  const pulses = await fetchRecentPulses();
  const cutoff7d = Date.now() - 7 * 24 * 60 * 60 * 1000;

  const counts7d = new Map();
  const counts30d = new Map();

  for (const p of pulses) {
    counts30d.set(p.restaurant_id, (counts30d.get(p.restaurant_id) ?? 0) + 1);
    if (new Date(p.created_at).getTime() >= cutoff7d) {
      counts7d.set(p.restaurant_id, (counts7d.get(p.restaurant_id) ?? 0) + 1);
    }
  }

  const scored = seedRestaurants.map((spot) => {
    const p7 = counts7d.get(spot.id) ?? 0;
    const p30 = counts30d.get(spot.id) ?? 0;
    const baseline = Number(spot.baselineGrowthScore ?? (spot.isRisingStar ? 35 : 15));
    const risingScore = baseline + p7 * 5 + p30 * 2;
    return { spot, p7, p30, baseline, risingScore };
  });

  // Top 14 highest-momentum spots become Rising Stars
  const sortedIds = [...scored]
    .sort((a, b) => b.risingScore - a.risingScore)
    .slice(0, 14)
    .map((entry) => entry.spot.id);
  const risingIdSet = new Set(sortedIds);

  const nowIso = new Date().toISOString();
  const rows = scored.map(({ spot, p7, p30, baseline, risingScore }) => {
    const isRising = risingIdSet.has(spot.id);
    const badgeZh =
      p30 >= 3
        ? `近30日 +${p30} 人力推`
        : spot.risingBadgeZh ?? (isRising ? '近期好評急升' : null);
    const badgeEn =
      p30 >= 3
        ? `+${p30} Recent Foodie Pulses`
        : spot.risingBadgeEn ?? (isRising ? 'Recent Review Surge' : null);

    return {
      id: spot.id,
      name_zh: spot.nameZh,
      name_en: spot.nameEn,
      signature_dish_zh: spot.signatureDishZh,
      signature_dish_en: spot.signatureDishEn,
      genre: spot.genre,
      district: spot.district,
      price_tier: spot.priceTier,
      lat: spot.lat,
      lng: spot.lng,
      has_openrice_booking: Boolean(spot.hasOpenRiceBooking),
      openrice_url: spot.openRiceUrl,
      vibe_tag_zh: spot.vibeTagZh,
      vibe_tag_en: spot.vibeTagEn,
      baseline_growth_score: baseline,
      pulse_count_7d: p7,
      pulse_count_30d: p30,
      rising_score: risingScore,
      is_rising_star: isRising,
      rising_badge_zh: badgeZh,
      rising_badge_en: badgeEn,
      updated_at: nowIso,
    };
  });

  const upsertRes = await fetch(`${SUPABASE_URL}/rest/v1/restaurants?on_conflict=id`, {
    method: 'POST',
    headers: {
      ...headers,
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(rows),
  });

  if (!upsertRes.ok) {
    const body = await upsertRes.text();
    throw new Error(`Failed to upsert restaurants (${upsertRes.status}): ${body}`);
  }

  console.log(`Synced ${rows.length} HK spots to Supabase (${pulses.length} recent pulses).`);
  console.log('Top 5 Rising Stars:');
  for (const top of [...scored].sort((a, b) => b.risingScore - a.risingScore).slice(0, 5)) {
    console.log(
      ` - ${top.spot.nameZh} (${top.spot.nameEn}): score=${top.risingScore}, 7d=${top.p7}, 30d=${top.p30}`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
