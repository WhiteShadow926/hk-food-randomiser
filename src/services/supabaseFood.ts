import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { DistrictId, GenreId, PriceTier, Restaurant } from '../types/food';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function getSupabaseClient(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cachedClient;
}

interface CloudRestaurantRow {
  id: string;
  name_zh: string;
  name_en: string;
  signature_dish_zh: string;
  signature_dish_en: string;
  genre: string;
  district: string;
  price_tier: string;
  lat: number;
  lng: number;
  has_openrice_booking: boolean;
  openrice_url: string;
  vibe_tag_zh: string;
  vibe_tag_en: string;
  baseline_growth_score: number;
  pulse_count_30d: number;
  rising_score: number;
  is_rising_star: boolean;
  rising_badge_zh: string | null;
  rising_badge_en: string | null;
}

function mapCloudRow(row: CloudRestaurantRow): Restaurant {
  return {
    id: row.id,
    nameZh: row.name_zh,
    nameEn: row.name_en,
    signatureDishZh: row.signature_dish_zh,
    signatureDishEn: row.signature_dish_en,
    genre: row.genre as GenreId,
    district: row.district as DistrictId,
    priceTier: row.price_tier as PriceTier,
    lat: row.lat,
    lng: row.lng,
    hasOpenRiceBooking: row.has_openrice_booking,
    openRiceUrl: row.openrice_url,
    vibeTagZh: row.vibe_tag_zh,
    vibeTagEn: row.vibe_tag_en,
    baselineGrowthScore: row.baseline_growth_score,
    pulseCount30d: row.pulse_count_30d,
    risingScore: row.rising_score,
    isRisingStar: row.is_rising_star,
    risingBadgeZh: row.rising_badge_zh ?? undefined,
    risingBadgeEn: row.rising_badge_en ?? undefined,
  };
}

function getTodayKey(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `rascal_pulsed_${yyyy}-${mm}-${dd}`;
}

function getOrCreateFingerprint(): string {
  const key = 'rascal_client_fp';
  try {
    const existing = window.localStorage.getItem(key);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `fp_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(key, generated);
    return generated;
  } catch {
    return `fp_anon_${Date.now()}`;
  }
}

export function loadPulsedIdsToday(): Set<string> {
  try {
    const raw = window.localStorage.getItem(getTodayKey());
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function savePulsedIdToday(restaurantId: string): Set<string> {
  const next = loadPulsedIdsToday();
  next.add(restaurantId);
  try {
    window.localStorage.setItem(getTodayKey(), JSON.stringify([...next]));
  } catch {
    // Ignore storage quota / private mode restrictions
  }
  return next;
}

export async function fetchCloudRestaurants(): Promise<{
  restaurants: Restaurant[] | null;
  connected: boolean;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return { restaurants: null, connected: false };
  }

  try {
    const { data, error } = await client
      .from('restaurants')
      .select(
        'id,name_zh,name_en,signature_dish_zh,signature_dish_en,genre,district,price_tier,lat,lng,has_openrice_booking,openrice_url,vibe_tag_zh,vibe_tag_en,baseline_growth_score,pulse_count_30d,rising_score,is_rising_star,rising_badge_zh,rising_badge_en'
      )
      .order('rising_score', { ascending: false });

    if (error || !data || data.length === 0) {
      return { restaurants: null, connected: false };
    }

    return {
      restaurants: (data as CloudRestaurantRow[]).map(mapCloudRow),
      connected: true,
    };
  } catch {
    return { restaurants: null, connected: false };
  }
}

export async function submitRestaurantPulse(restaurantId: string): Promise<{
  inserted: boolean;
  pulseCount30d?: number;
  risingScore?: number;
  cloudSynced: boolean;
}> {
  savePulsedIdToday(restaurantId);
  // Live OpenStreetMap nearby venues are not in the curated Postgres FK table; store love locally
  if (restaurantId.startsWith('osm-')) {
    return { inserted: true, cloudSynced: false };
  }
  const client = getSupabaseClient();
  if (!client) {
    return { inserted: true, cloudSynced: false };
  }

  try {
    const fp = getOrCreateFingerprint();
    const { data, error } = await client.rpc('record_restaurant_pulse', {
      p_restaurant_id: restaurantId,
      p_fingerprint: fp,
    });

    if (error || !data) {
      return { inserted: true, cloudSynced: false };
    }

    const result = data as {
      inserted?: boolean;
      pulse_count_30d?: number;
      rising_score?: number;
    };

    return {
      inserted: Boolean(result.inserted),
      pulseCount30d: result.pulse_count_30d,
      risingScore: result.rising_score,
      cloudSynced: true,
    };
  } catch {
    return { inserted: true, cloudSynced: false };
  }
}
