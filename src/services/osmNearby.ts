import type { GenreId, PriceTier, Restaurant } from '../types/food';
import {
  calculateDistanceKm,
  isInsideHongKong,
  resolveHongKongNeighborhood,
} from '../utils/geo';

const CSDI_FEHD_ENDPOINT =
  'https://portal.csdi.gov.hk/server/rest/services/common/fehd_rcd_1630036390312_58893/MapServer/0/query';

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const memoryCache = new Map<string, Restaurant[]>();

interface FehdAttributes {
  OBJECTID?: number;
  NAME_TC?: string | null;
  NAME_EN?: string | null;
  ADDRESS_TC?: string | null;
  ADDRESS_EN?: string | null;
  SEARCH01_TC?: string | null;
  SEARCH01_EN?: string | null;
  NSEARCH03_TC?: string | null;
  NSEARCH03_EN?: string | null;
  LATITUDE?: string | number | null;
  LONGITUDE?: string | number | null;
}

interface FehdResponse {
  features?: Array<{ attributes?: FehdAttributes }>;
}

interface OsmElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

function classifyFoodGenre(
  fullName: string,
  extraHints: string,
  amenity = '',
  shop = ''
): GenreId {
  const text = `${fullName} ${extraHints} ${amenity} ${shop}`.toLowerCase();

  // 1. Bar & Wine
  if (
    amenity === 'bar' ||
    amenity === 'pub' ||
    amenity === 'biergarten' ||
    shop === 'wine' ||
    shop === 'alcohol' ||
    /\bbar\b|\bpub\b|wine|cocktail|craft_beer|taproom|lounge|tavern|speakeasy|酒吧|酒館|酒廊|清吧|精釀/.test(
      text
    )
  ) {
    return 'bar_wine';
  }

  // 2. Drinks & Hand-Shaken Tea Shops
  if (
    shop === 'tea' ||
    /bubble_tea|juice|smoothie|茶飲|手搖|檸檬茶|茗茶|喜茶|天仁|吃茶|賞茶|絲茶|貢茶|清玉|迷客夏|一芳|歇腳亭|comebuy|sharetea|heytea|chicha|boba|tenren|milksha|gong cha|coco都可|茶百道|蜜雪冰城|台蓋|奈雪|霸王茶姬|林香檸/.test(
      text
    )
  ) {
    return 'drinks';
  }

  // 3. Desserts / Tong Sui
  if (
    amenity === 'ice_cream' ||
    shop === 'pastry' ||
    shop === 'confectionery' ||
    shop === 'chocolate' ||
    /dessert|ice_cream|gelato|cake|sweet|pastry|waffle|pancake|patisserie|甜品|糖水|冰屋|刨冰|豆花|豆腐花|滿記|許留山|聰嫂|佳佳|研香|鮮芋仙|雪糕|西餅|餅店|蛋糕|鬆餅|班戟|kakigori|haagen|godiva|lady m/.test(
      text
    )
  ) {
    return 'dessert';
  }

  // 4. Japanese / Ramen
  if (
    /japanese|ramen|sushi|udon|tonkotsu|izakaya|tempura|yakitori|omakase|donburi|yakiniku|拉麵|壽司|日式|日本|和食|居酒屋|燒肉|豚王|一蘭|壽司郎|元気|丼|刺身|放題|吉野家|薩莉亞|松屋|すき家|sukiya|sushiro|genki|ichiran|marugame|丸龜/.test(
      text
    )
  ) {
    return 'japanese';
  }

  // 5. Thai
  if (/thai|泰國|泰式|泰菜|船麵|冬蔭|海南雞|泰/.test(text)) {
    return 'thai';
  }

  // 6. Taiwanese
  if (/taiwan|台灣|台式|臺灣|滷肉|阿元|程班長|八方雲集|段純貞|茶木|鐵路便當/.test(text)) {
    return 'taiwanese';
  }

  // 7. Hotpot
  if (
    /hotpot|hot_pot|hot pot|shabu|火鍋|邊爐|雞煲|牛骨鍋|鍋居|牛大人|湊湊|616|海底撈|牛涮鍋|溫野菜|mou mou|打邊爐/.test(
      text
    )
  ) {
    return 'hotpot';
  }

  // 8. Dim Sum / Cantonese Tea House
  if (
    /dim_sum|dim sum|yum_cha|點心|酒家|海鮮酒家|茶居|茶樓|酒樓|中菜|粵菜|添好運|稻香|美心皇宮|譽宴|點點心|唐宮|翡翠/.test(
      text
    )
  ) {
    return 'dim_sum';
  }

  // 9. Siu Mei
  if (
    /燒味|燒臘|燒腊|燒鵝|叉燒|油雞|太興|再興|甘牌|一樂|棋哥|棋子燒鵝|陳記燒鵝|roast_goose|roast goose|siu mei/.test(
      text
    )
  ) {
    return 'siu_mei';
  }

  // 10. Noodles / Cart Noodles / Pho
  if (
    /noodle|pho|粉麵|車仔麵|麵家|麵館|麵店|米線|雲吞|牛腩|魚蛋|魚疍|油渣麵|越南粉|譚仔|三哥|南記|銀龍|潮州粉麵/.test(
      text
    )
  ) {
    return 'noodles';
  }

  // 11. Cafe / Western / Bistro
  if (
    amenity === 'cafe' ||
    shop === 'coffee' ||
    shop === 'bakery' ||
    /coffee|western|italian|french|american|burger|pizza|steak|sandwich|pasta|cafe|bistro|brunch|bakery|mediterranean|grill|咖啡|西餐|意粉|漢堡|薄餅|牛扒|starbucks|pacific coffee|pret|mcdonald|kfc|pizza hut|five guys|shake shack|subway/.test(
      text
    )
  ) {
    return 'cafe_western';
  }

  // 12. Default HK Eatery -> Cha Chaan Teng (冰室 / 茶餐廳 / 小食店 / 美食館)
  return 'cha_chaan_teng';
}

function estimatePriceTier(genre: GenreId, hint = ''): PriceTier {
  const lower = hint.toLowerCase();
  if (
    genre === 'drinks' ||
    genre === 'dessert' ||
    lower === 'fast_food' ||
    lower === 'ice_cream' ||
    lower.includes('小食')
  ) {
    return '<$50';
  }
  if (genre === 'hotpot' || genre === 'bar_wine') {
    return '$101-$200';
  }
  return '$50-$100';
}

const DEFAULT_SIGNATURE_BY_GENRE: Record<GenreId, { zh: string; en: string }> = {
  cha_chaan_teng: { zh: '港式茶餐 / 附近人氣食肆', en: 'HK Diner & Local Eatery' },
  dim_sum: { zh: '港式點心 / 茶樓美點', en: 'Dim Sum & Tea House Bites' },
  siu_mei: { zh: '明爐燒味 / 叉燒燒臘飯', en: 'Cantonese Roast Meats & Rice' },
  noodles: { zh: '招牌粉麵 / 米線車仔麵', en: 'Local Noodles & Soup Bowls' },
  hotpot: { zh: '精選火鍋 / 邊爐聚餐', en: 'Hotpot & Group Dining' },
  japanese: { zh: '日式拉麵 / 壽司日本料理', en: 'Japanese Ramen, Sushi & Dining' },
  thai: { zh: '惹味泰式粉麵 / 泰國菜', en: 'Authentic Thai Dishes & Noodles' },
  taiwanese: { zh: '台式牛肉麵 / 滷肉飯小食', en: 'Taiwanese Noodles & Bento' },
  cafe_western: { zh: '精品咖啡 / 西式輕食簡餐', en: 'Coffee, Bakery & Western Bites' },
  dessert: { zh: '飯後糖水 / 人氣甜品雪糕', en: 'Tong Sui, Cakes & Sweet Treats' },
  drinks: { zh: '手搖茶飲 / 特色鮮果飲品', en: 'Bubble Tea & Fresh Drink Shop' },
  bar_wine: { zh: '特色調酒 / 紅白酒精釀吧', en: 'Cocktails, Wine & Craft Drinks' },
};

function shortenAddress(raw: string | null | undefined, maxLen: number): string {
  if (!raw) return '';
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1)}…`;
}

function buildOsmSignatureLine(
  tags: Record<string, string>,
  genre: GenreId
): { zh: string; en: string } {
  const street = (tags['addr:street'] ?? tags['addr:full'] ?? '').trim();
  const cuisineRaw = (tags.cuisine ?? '').replace(/_/g, ' ').replace(/;/g, ' / ').trim();
  const base = DEFAULT_SIGNATURE_BY_GENRE[genre];

  return {
    zh: street ? `${base.zh}（${shortenAddress(street, 24)}）` : base.zh,
    en: cuisineRaw
      ? `${cuisineRaw.charAt(0).toUpperCase()}${cuisineRaw.slice(1)} • Live OSM`
      : street
        ? `${base.en} (${shortenAddress(street, 34)})`
        : base.en,
  };
}

function normalizeNameKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/[\s\-_()（）'’.&]/g, '')
    .trim();
}

function extractBilingualNames(tags: Record<string, string>): { nameZh: string; nameEn: string } {
  const rawName = (tags.name ?? '').trim();
  const zhTag = (tags['name:zh'] ?? tags['name:zh-Hant'] ?? tags['name:yue'] ?? '').trim();
  const enTag = (tags['name:en'] ?? '').trim();

  const nameZh = zhTag || rawName || enTag;
  const nameEn = enTag || rawName || zhTag;
  return { nameZh, nameEn };
}

async function fetchCsdiRadius(
  lat: number,
  lng: number,
  distanceMeters: number,
  limit: number
): Promise<FehdAttributes[]> {
  const params = new URLSearchParams({
    where: 'NSEARCH03_TC IS NOT NULL',
    geometry: `${lng.toFixed(5)},${lat.toFixed(5)}`,
    geometryType: 'esriGeometryPoint',
    inSR: '4326',
    distance: String(distanceMeters),
    units: 'esriSRUnit_Meter',
    spatialRel: 'esriSpatialRelIntersects',
    outFields:
      'OBJECTID,NAME_TC,NAME_EN,ADDRESS_TC,ADDRESS_EN,SEARCH01_TC,SEARCH01_EN,NSEARCH03_TC,NSEARCH03_EN,LATITUDE,LONGITUDE',
    returnGeometry: 'false',
    resultRecordCount: String(limit),
    f: 'json',
  });

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(`${CSDI_FEHD_ENDPOINT}?${params.toString()}`, {
      method: 'GET',
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!res.ok) return [];
    const json = (await res.json()) as FehdResponse;
    if (!Array.isArray(json.features)) return [];
    return json.features
      .map((f) => f.attributes)
      .filter((attr): attr is FehdAttributes => Boolean(attr));
  } catch {
    window.clearTimeout(timer);
    return [];
  }
}

async function fetchCsdiNearbySpots(
  lat: number,
  lng: number,
  radiusMeters: number
): Promise<Restaurant[]> {
  const outerRadius = Math.max(radiusMeters, 3100);
  const [innerRes, outerRes] = await Promise.allSettled([
    fetchCsdiRadius(lat, lng, 1050, 120),
    fetchCsdiRadius(lat, lng, outerRadius, 180),
  ]);

  const rawList: FehdAttributes[] = [];
  if (innerRes.status === 'fulfilled') rawList.push(...innerRes.value);
  if (outerRes.status === 'fulfilled') rawList.push(...outerRes.value);

  if (rawList.length === 0) return [];

  const results: Restaurant[] = [];
  const seenObjectIds = new Set<number>();

  for (const attr of rawList) {
    if (attr.OBJECTID !== undefined) {
      if (seenObjectIds.has(attr.OBJECTID)) continue;
      seenObjectIds.add(attr.OBJECTID);
    }

    const nameZh = String(attr.NSEARCH03_TC ?? attr.NSEARCH03_EN ?? '').trim();
    const nameEn = String(attr.NSEARCH03_EN ?? attr.NSEARCH03_TC ?? '').trim();
    if (!nameZh) continue;

    const ptLat = Number(attr.LATITUDE);
    const ptLng = Number(attr.LONGITUDE);
    if (!Number.isFinite(ptLat) || !Number.isFinite(ptLng)) continue;
    if (!isInsideHongKong(ptLat, ptLng)) continue;

    const licenceTc = String(attr.NAME_TC ?? '').trim();
    const licenceEn = String(attr.NAME_EN ?? '').trim();
    const genre = classifyFoodGenre(`${nameZh} ${nameEn}`, `${licenceTc} ${licenceEn}`);
    const area = resolveHongKongNeighborhood(ptLat, ptLng);
    const baseSig = DEFAULT_SIGNATURE_BY_GENRE[genre];
    const addrZh = shortenAddress(attr.ADDRESS_TC, 26);
    const addrEn = shortenAddress(attr.ADDRESS_EN, 40);

    results.push({
      id: `osm-fehd-${attr.OBJECTID ?? `${ptLat.toFixed(5)}-${ptLng.toFixed(5)}`}`,
      nameZh,
      nameEn,
      signatureDishZh: addrZh ? `${baseSig.zh}（${addrZh}）` : baseSig.zh,
      signatureDishEn: addrEn ? `${baseSig.en} (${addrEn})` : baseSig.en,
      genre,
      district: area.fallbackDistrict,
      customAreaZh: area.areaZh,
      customAreaEn: area.areaEn,
      matchedHub: area.matchedHub,
      isLiveNearby: true,
      priceTier: estimatePriceTier(genre, licenceTc),
      lat: ptLat,
      lng: ptLng,
      hasOpenRiceBooking: false,
      isRisingStar: false,
      openRiceUrl: `https://www.openrice.com/zh/hongkong/restaurants?what=${encodeURIComponent(nameZh)}`,
      vibeTagZh: '香港實時持牌食肆',
      vibeTagEn: 'HK Licensed Eatery',
      baselineGrowthScore: 10,
      pulseCount30d: 0,
      risingScore: 10,
    });
  }

  return results;
}

async function fetchOverpassFallbackSpots(
  lat: number,
  lng: number,
  radiusMeters: number
): Promise<Restaurant[]> {
  const outerRadius = Math.max(radiusMeters, 3050);
  const latStr = lat.toFixed(5);
  const lngStr = lng.toFixed(5);
  const query = `[out:json][timeout:10];(nwr["amenity"~"^(restaurant|cafe|fast_food|bar|pub|ice_cream|biergarten)$"]["name"](around:1050,${latStr},${lngStr});nwr["shop"~"^(tea|coffee|bakery|pastry|confectionery|chocolate|wine|alcohol)$"]["name"](around:1050,${latStr},${lngStr}););out center 100;(nwr["amenity"~"^(restaurant|cafe|fast_food|bar|pub|ice_cream|biergarten)$"]["name"](around:${outerRadius},${latStr},${lngStr});nwr["shop"~"^(tea|coffee|bakery|pastry|confectionery|chocolate|wine|alcohol)$"]["name"](around:${outerRadius},${latStr},${lngStr}););out center 140;`;
  const body = `data=${encodeURIComponent(query)}`;

  const elements = await new Promise<OsmElement[]>((resolve) => {
    const controllers: AbortController[] = [];
    const timers: number[] = [];
    let settled = false;
    let remaining = OVERPASS_ENDPOINTS.length;

    const finish = (els: OsmElement[]) => {
      if (settled) return;
      settled = true;
      for (const id of timers) window.clearTimeout(id);
      for (const ctrl of controllers) ctrl.abort();
      resolve(els);
    };

    const launchMirror = (endpoint: string) => {
      if (settled) return;
      const controller = new AbortController();
      controllers.push(controller);
      const abortTimer = window.setTimeout(() => controller.abort(), 7000);
      timers.push(abortTimer);

      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        },
        body,
        signal: controller.signal,
      })
        .then(async (res) => {
          window.clearTimeout(abortTimer);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const json = (await res.json()) as { elements?: OsmElement[] };
          if (Array.isArray(json.elements) && json.elements.length > 0) {
            finish(json.elements);
            return;
          }
          throw new Error('Empty elements');
        })
        .catch(() => {
          window.clearTimeout(abortTimer);
          remaining -= 1;
          if (remaining <= 0) finish([]);
        });
    };

    OVERPASS_ENDPOINTS.forEach((endpoint, idx) => {
      if (idx === 0) {
        launchMirror(endpoint);
      } else {
        const staggerTimer = window.setTimeout(() => launchMirror(endpoint), idx * 1500);
        timers.push(staggerTimer);
      }
    });
  });

  if (elements.length === 0) return [];

  const results: Restaurant[] = [];
  for (const el of elements) {
    const tags = el.tags;
    if (!tags) continue;
    const ptLat = el.lat ?? el.center?.lat;
    const ptLng = el.lon ?? el.center?.lon;
    if (ptLat === undefined || ptLng === undefined) continue;

    const { nameZh, nameEn } = extractBilingualNames(tags);
    if (!nameZh) continue;

    const amenity = (tags.amenity ?? '').toLowerCase();
    const shop = (tags.shop ?? '').toLowerCase();
    const cuisine = (tags.cuisine ?? '').toLowerCase();
    const genre = classifyFoodGenre(`${nameZh} ${nameEn}`, cuisine, amenity, shop);
    const area = resolveHongKongNeighborhood(ptLat, ptLng);
    const sig = buildOsmSignatureLine(tags, genre);

    results.push({
      id: `osm-${el.type}-${el.id}`,
      nameZh,
      nameEn,
      signatureDishZh: sig.zh,
      signatureDishEn: sig.en,
      genre,
      district: area.fallbackDistrict,
      customAreaZh: area.areaZh,
      customAreaEn: area.areaEn,
      matchedHub: area.matchedHub,
      isLiveNearby: true,
      priceTier: estimatePriceTier(genre, amenity),
      lat: ptLat,
      lng: ptLng,
      hasOpenRiceBooking: false,
      isRisingStar: false,
      openRiceUrl: `https://www.openrice.com/zh/hongkong/restaurants?what=${encodeURIComponent(nameZh)}`,
      vibeTagZh: 'OpenStreetMap 附近實時',
      vibeTagEn: 'Live Nearby (OSM)',
      baselineGrowthScore: 10,
      pulseCount30d: 0,
      risingScore: 10,
    });
  }

  return results;
}

function deduplicateAndSort(spots: Restaurant[], originLat: number, originLng: number): Restaurant[] {
  const unique: Restaurant[] = [];
  const seenNames: { key: string; lat: number; lng: number }[] = [];

  for (const spot of spots) {
    const normKey = normalizeNameKey(spot.nameZh);
    if (!normKey) continue;
    const isDup = seenNames.some(
      (prev) =>
        prev.key === normKey && calculateDistanceKm(prev.lat, prev.lng, spot.lat, spot.lng) < 0.2
    );
    if (isDup) continue;
    seenNames.push({ key: normKey, lat: spot.lat, lng: spot.lng });
    unique.push(spot);
  }

  unique.sort(
    (a, b) =>
      calculateDistanceKm(originLat, originLng, a.lat, a.lng) -
      calculateDistanceKm(originLat, originLng, b.lat, b.lng)
  );

  return unique;
}

export async function fetchNearbyOsmRestaurants(
  lat: number,
  lng: number,
  radiusMeters = 3000
): Promise<Restaurant[]> {
  const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)},${radiusMeters}`;
  const cachedMem = memoryCache.get(cacheKey);
  if (cachedMem) return cachedMem;

  const storageKey = `rascal_hk_nearby_v2_${cacheKey}`;
  try {
    const cachedSession = window.sessionStorage.getItem(storageKey);
    if (cachedSession) {
      const parsed = JSON.parse(cachedSession) as Restaurant[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryCache.set(cacheKey, parsed);
        return parsed;
      }
    }
  } catch {
    // Ignore sessionStorage errors
  }

  let combined: Restaurant[] = [];

  // Primary engine: Official HK Gov CSDI FEHD Licensed Restaurants (~1.3s inside HK, 100% free)
  if (isInsideHongKong(lat, lng)) {
    combined = await fetchCsdiNearbySpots(lat, lng, radiusMeters);
  }

  // Fallback engine: OpenStreetMap Overpass 2-tier staggered race if CSDI returned < 12 spots
  if (combined.length < 12) {
    const osmSpots = await fetchOverpassFallbackSpots(lat, lng, radiusMeters);
    combined = [...combined, ...osmSpots];
  }

  const results = deduplicateAndSort(combined, lat, lng);
  if (results.length === 0) return [];

  memoryCache.set(cacheKey, results);
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(results));
  } catch {
    // Ignore storage quota
  }

  return results;
}
