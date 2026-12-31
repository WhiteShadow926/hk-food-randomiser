import type { DistrictId, Language } from '../types/food';

const EARTH_RADIUS_KM = 6371;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function formatDistance(km: number, lang: Language): string {
  if (km < 1) {
    const meters = Math.max(50, Math.round((km * 1000) / 10) * 10);
    return lang === 'zh' ? `${meters} 米` : `${meters} m`;
  }
  return lang === 'zh' ? `${km.toFixed(1)} 公里` : `${km.toFixed(1)} km`;
}

export function formatWalkEstimate(km: number, lang: Language): string | null {
  if (km > 2.0) return null;
  const mins = Math.max(1, Math.round((km * 1000) / 75));
  return lang === 'zh' ? `約行 ${mins} 分鐘` : `~${mins} min walk`;
}

export function isInsideHongKong(lat: number, lng: number): boolean {
  return lat >= 22.13 && lat <= 22.58 && lng >= 113.81 && lng <= 114.45;
}

export interface HKHubPreset {
  id: DistrictId;
  labelZh: string;
  labelEn: string;
  lat: number;
  lng: number;
}

export const HK_HUB_PRESETS: HKHubPreset[] = [
  { id: 'central_sheung_wan', labelZh: '中環站', labelEn: 'Central MTR', lat: 22.2819, lng: 114.1582 },
  { id: 'wan_chai', labelZh: '灣仔站', labelEn: 'Wan Chai MTR', lat: 22.2775, lng: 114.1731 },
  { id: 'causeway_bay', labelZh: '銅鑼灣站', labelEn: 'CWB MTR', lat: 22.2801, lng: 114.1849 },
  { id: 'tst_jordan', labelZh: '尖沙咀 / 佐敦', labelEn: 'TST / Jordan', lat: 22.3016, lng: 114.1721 },
  { id: 'mong_kok', labelZh: '旺角站', labelEn: 'Mong Kok MTR', lat: 22.3193, lng: 114.1694 },
  { id: 'sham_shui_po', labelZh: '深水埗站', labelEn: 'SSP MTR', lat: 22.3307, lng: 114.1622 },
  { id: 'kwun_tong', labelZh: '觀塘站', labelEn: 'Kwun Tong MTR', lat: 22.3121, lng: 114.2263 },
  { id: 'sha_tin', labelZh: '沙田站', labelEn: 'Sha Tin MTR', lat: 22.3824, lng: 114.1879 },
];
