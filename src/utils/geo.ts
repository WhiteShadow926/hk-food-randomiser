import type { DistrictId, Language, Restaurant } from '../types/food';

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

interface HKNeighborhood {
  areaZh: string;
  areaEn: string;
  lat: number;
  lng: number;
  hub?: DistrictId;
}

const HK_NEIGHBORHOODS: HKNeighborhood[] = [
  { areaZh: '中環 / 上環', areaEn: 'Central / Sheung Wan', lat: 22.2828, lng: 114.1552, hub: 'central_sheung_wan' },
  { areaZh: '西環 / 堅尼地城', areaEn: 'Sai Wan / Kennedy Town', lat: 22.2821, lng: 114.1292 },
  { areaZh: '灣仔', areaEn: 'Wan Chai', lat: 22.2775, lng: 114.1731, hub: 'wan_chai' },
  { areaZh: '銅鑼灣', areaEn: 'Causeway Bay', lat: 22.2801, lng: 114.1849, hub: 'causeway_bay' },
  { areaZh: '北角 / 炮台山', areaEn: 'North Point / Fortress Hill', lat: 22.2908, lng: 114.1995 },
  { areaZh: '太古 / 鰂魚涌', areaEn: 'Tai Koo / Quarry Bay', lat: 22.2862, lng: 114.2155 },
  { areaZh: '筲箕灣 / 柴灣', areaEn: 'Shau Kei Wan / Chai Wan', lat: 22.2725, lng: 114.2345 },
  { areaZh: '香港仔 / 黃竹坑', areaEn: 'Aberdeen / Wong Chuk Hang', lat: 22.2485, lng: 114.1602 },
  { areaZh: '尖沙咀 / 佐敦', areaEn: 'TST / Jordan', lat: 22.3016, lng: 114.1721, hub: 'tst_jordan' },
  { areaZh: '油麻地 / 何文田', areaEn: 'Yau Ma Tei / Ho Man Tin', lat: 22.3127, lng: 114.1715 },
  { areaZh: '旺角 / 太子', areaEn: 'Mong Kok / Prince Edward', lat: 22.3193, lng: 114.1694, hub: 'mong_kok' },
  { areaZh: '深水埗', areaEn: 'Sham Shui Po', lat: 22.3307, lng: 114.1622, hub: 'sham_shui_po' },
  { areaZh: '長沙灣 / 荔枝角', areaEn: 'Cheung Sha Wan / Lai Chi Kok', lat: 22.3372, lng: 114.1494 },
  { areaZh: '紅磡 / 土瓜灣', areaEn: 'Hung Hom / To Kwa Wan', lat: 22.3105, lng: 114.1885 },
  { areaZh: '九龍城 / 啟德', areaEn: 'Kowloon City / Kai Tak', lat: 22.3289, lng: 114.1912 },
  { areaZh: '黃大仙 / 鑽石山', areaEn: 'Wong Tai Sin / Diamond Hill', lat: 22.3414, lng: 114.1975 },
  { areaZh: '九龍灣', areaEn: 'Kowloon Bay', lat: 22.3235, lng: 114.2141 },
  { areaZh: '觀塘', areaEn: 'Kwun Tong', lat: 22.3121, lng: 114.2263, hub: 'kwun_tong' },
  { areaZh: '將軍澳 / 坑口', areaEn: 'Tseung Kwan O', lat: 22.3122, lng: 114.2614 },
  { areaZh: '荃灣', areaEn: 'Tsuen Wan', lat: 22.3713, lng: 114.1141 },
  { areaZh: '葵芳 / 葵涌', areaEn: 'Kwai Fong / Kwai Chung', lat: 22.3571, lng: 114.1279 },
  { areaZh: '青衣', areaEn: 'Tsing Yi', lat: 22.3585, lng: 114.1066 },
  { areaZh: '沙田 / 大圍', areaEn: 'Sha Tin / Tai Wai', lat: 22.3824, lng: 114.1879, hub: 'sha_tin' },
  { areaZh: '馬鞍山', areaEn: 'Ma On Shan', lat: 22.4243, lng: 114.2317 },
  { areaZh: '大埔', areaEn: 'Tai Po', lat: 22.4508, lng: 114.1642 },
  { areaZh: '粉嶺 / 上水', areaEn: 'Fanling / Sheung Shui', lat: 22.4981, lng: 114.1325 },
  { areaZh: '元朗 / 天水圍', areaEn: 'Yuen Long / Tin Shui Wai', lat: 22.4445, lng: 114.0222 },
  { areaZh: '屯門', areaEn: 'Tuen Mun', lat: 22.3916, lng: 113.9725 },
  { areaZh: '東涌 / 離島', areaEn: 'Tung Chung / Lantau', lat: 22.2892, lng: 113.9412 },
];

export function resolveHongKongNeighborhood(
  lat: number,
  lng: number
): {
  areaZh: string;
  areaEn: string;
  matchedHub: DistrictId | null;
  fallbackDistrict: DistrictId;
} {
  let closestArea = HK_NEIGHBORHOODS[0];
  let minAreaDist = Infinity;
  for (const area of HK_NEIGHBORHOODS) {
    const d = calculateDistanceKm(lat, lng, area.lat, area.lng);
    if (d < minAreaDist) {
      minAreaDist = d;
      closestArea = area;
    }
  }

  let closestHub = HK_HUB_PRESETS[0];
  let minHubDist = Infinity;
  for (const hub of HK_HUB_PRESETS) {
    const d = calculateDistanceKm(lat, lng, hub.lat, hub.lng);
    if (d < minHubDist) {
      minHubDist = d;
      closestHub = hub;
    }
  }

  return {
    areaZh: closestArea.areaZh,
    areaEn: closestArea.areaEn,
    matchedHub: minHubDist <= 2.2 ? closestHub.id : null,
    fallbackDistrict: closestHub.id,
  };
}

export function getSpotAreaLabel(
  spot: Restaurant,
  lang: Language,
  districtLabels: Record<DistrictId, { zh: string; en: string }>
): string {
  if (lang === 'zh' && spot.customAreaZh) return spot.customAreaZh;
  if (lang === 'en' && spot.customAreaEn) return spot.customAreaEn;
  return districtLabels[spot.district][lang];
}
