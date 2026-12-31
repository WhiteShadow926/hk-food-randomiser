import type { GenreId, PriceTier, Restaurant } from '../types/food';
import { calculateDistanceKm, resolveHongKongNeighborhood } from '../utils/geo';

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const memoryCache = new Map<string, Restaurant[]>();

interface OsmElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

function classifyOsmGenre(tags: Record<string, string>, fullName: string): GenreId {
  const amenity = (tags.amenity ?? '').toLowerCase();
  const shop = (tags.shop ?? '').toLowerCase();
  const cuisine = (tags.cuisine ?? '').toLowerCase();
  const text = `${fullName} ${cuisine} ${amenity} ${shop}`.toLowerCase();

  // 1. Bar & Wine
  if (
    amenity === 'bar' ||
    amenity === 'pub' ||
    amenity === 'biergarten' ||
    shop === 'wine' ||
    shop === 'alcohol' ||
    /wine|cocktail|craft_beer|taproom|酒吧|酒館|酒廊|清吧|精釀/.test(text)
  ) {
    return 'bar_wine';
  }

  // 2. Drinks & Hand-Shaken Tea Shops
  if (
    shop === 'tea' ||
    /bubble_tea|juice|smoothie|茶飲|手搖|檸檬茶|喜茶|天仁|吃茶|賞茶|絲茶|貢茶|清玉|迷客夏|一芳|歇腳亭|comebuy|sharetea|heytea|chicha|boba|tenren|milksha|gong cha|coco都可|茶百道|蜜雪冰城/.test(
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
    /dessert|ice_cream|gelato|cake|sweet|pastry|waffle|甜品|糖水|冰屋|刨冰|豆花|豆腐花|滿記|許留山|聰嫂|佳佳|研香|鮮芋仙|雪糕|西餅|餅店|蛋糕|kakigori|haagen|godiva/.test(
      text
    )
  ) {
    return 'dessert';
  }

  // 4. Japanese / Ramen
  if (
    /japanese|ramen|sushi|udon|tonkotsu|izakaya|tempura|yakitori|拉麵|壽司|日式|日本|豚王|一蘭|壽司郎|元気|丼|刺身|放題|吉野家|薩莉亞|松屋|すき家|sukiya|sushiro|genki/.test(
      text
    )
  ) {
    return 'japanese';
  }

  // 5. Thai
  if (/thai|泰國|泰式|泰菜|船麵|冬蔭/.test(text)) {
    return 'thai';
  }

  // 6. Taiwanese
  if (/taiwan|台灣|台式|滷肉|阿元|程班長|八方雲集|段純貞|茶木/.test(text)) {
    return 'taiwanese';
  }

  // 7. Hotpot
  if (/hotpot|hot_pot|shabu|火鍋|邊爐|雞煲|牛大人|湊湊|616|海底撈|牛涮鍋|溫野菜|mou mou/.test(text)) {
    return 'hotpot';
  }

  // 8. Dim Sum
  if (/dim_sum|yum_cha|點心|酒家|海鮮酒家|茶居|茶樓|添好運|稻香|美心皇宮|譽宴|點點心/.test(text)) {
    return 'dim_sum';
  }

  // 9. Siu Mei
  if (/燒味|燒臘|燒鵝|叉燒|油雞|太興|再興|甘牌|一樂|棋哥|陳記燒鵝|roast_goose/.test(text)) {
    return 'siu_mei';
  }

  // 10. Noodles / Cart Noodles
  if (/noodle|ramen|粉麵|車仔麵|麵家|米線|雲吞|牛腩|譚仔|三哥|南記|銀龍|潮州粉麵/.test(text)) {
    return 'noodles';
  }

  // 11. Cafe / Western
  if (
    amenity === 'cafe' ||
    shop === 'coffee' ||
    shop === 'bakery' ||
    /coffee|western|italian|french|american|burger|pizza|steak|sandwich|pasta|cafe|咖啡|西餐|意粉|漢堡|薄餅|starbucks|pacific coffee|pret|mcdonald|kfc|pizza hut|five guys|shake shack|subway/.test(
      text
    )
  ) {
    return 'cafe_western';
  }

  // 12. Default HK Eatery -> Cha Chaan Teng
  return 'cha_chaan_teng';
}

function estimatePriceTier(genre: GenreId, amenity: string): PriceTier {
  if (genre === 'drinks' || genre === 'dessert' || amenity === 'fast_food' || amenity === 'ice_cream') {
    return '<$50';
  }
  if (genre === 'hotpot' || genre === 'bar_wine') {
    return '$101-$200';
  }
  return '$50-$100';
}

function extractBilingualNames(tags: Record<string, string>): { nameZh: string; nameEn: string } {
  const rawName = (tags.name ?? '').trim();
  const zhTag = (tags['name:zh'] ?? tags['name:zh-Hant'] ?? tags['name:yue'] ?? '').trim();
  const enTag = (tags['name:en'] ?? '').trim();

  const nameZh = zhTag || rawName || enTag;
  const nameEn = enTag || rawName || zhTag;
  return { nameZh, nameEn };
}

function buildSignatureLine(
  tags: Record<string, string>,
  genre: GenreId
): { zh: string; en: string } {
  const street = (tags['addr:street'] ?? tags['addr:full'] ?? '').trim();
  const cuisineRaw = (tags.cuisine ?? '').replace(/_/g, ' ').replace(/;/g, ' / ').trim();

  const defaultByGenre: Record<GenreId, { zh: string; en: string }> = {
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

  const base = defaultByGenre[genre];
  return {
    zh: street ? `${base.zh}（${street}）` : base.zh,
    en: cuisineRaw
      ? `${cuisineRaw.charAt(0).toUpperCase()}${cuisineRaw.slice(1)} • Live OSM`
      : street
        ? `${base.en} (${street})`
        : base.en,
  };
}

function normalizeNameKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/[\s\-_()（）'’.&]/g, '')
    .trim();
}

export async function fetchNearbyOsmRestaurants(
  lat: number,
  lng: number,
  radiusMeters = 3000
): Promise<Restaurant[]> {
  const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)},${radiusMeters}`;
  const cachedMem = memoryCache.get(cacheKey);
  if (cachedMem) return cachedMem;

  const storageKey = `rascal_osm_nearby_${cacheKey}`;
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

  const query = `[out:json][timeout:10];(nwr["amenity"~"^(restaurant|cafe|fast_food|bar|pub|ice_cream|biergarten)$"]["name"](around:${radiusMeters},${lat.toFixed(5)},${lng.toFixed(5)});nwr["shop"~"^(tea|coffee|bakery|pastry|confectionery|chocolate|wine|alcohol)$"]["name"](around:${radiusMeters},${lat.toFixed(5)},${lng.toFixed(5)}););out center 140;`;
  const body = `data=${encodeURIComponent(query)}`;

  let elements: OsmElement[] = [];
  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        },
        body,
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (!res.ok) continue;
      const json = (await res.json()) as { elements?: OsmElement[] };
      if (Array.isArray(json.elements) && json.elements.length > 0) {
        elements = json.elements;
        break;
      }
    } catch {
      window.clearTimeout(timer);
      // Fail over to next mirror
    }
  }

  if (elements.length === 0) return [];

  const results: Restaurant[] = [];
  const seenNames: { key: string; lat: number; lng: number }[] = [];

  for (const el of elements) {
    const tags = el.tags;
    if (!tags) continue;
    const ptLat = el.lat ?? el.center?.lat;
    const ptLng = el.lon ?? el.center?.lon;
    if (ptLat === undefined || ptLng === undefined) continue;

    const { nameZh, nameEn } = extractBilingualNames(tags);
    if (!nameZh) continue;

    const normKey = normalizeNameKey(nameZh);
    if (!normKey) continue;

    // Deduplicate identical names within 250m (e.g. multiple mall entrances / duplicate nodes)
    const isDup = seenNames.some(
      (prev) => prev.key === normKey && calculateDistanceKm(prev.lat, prev.lng, ptLat, ptLng) < 0.25
    );
    if (isDup) continue;
    seenNames.push({ key: normKey, lat: ptLat, lng: ptLng });

    const genre = classifyOsmGenre(tags, `${nameZh} ${nameEn}`);
    const area = resolveHongKongNeighborhood(ptLat, ptLng);
    const sig = buildSignatureLine(tags, genre);
    const priceTier = estimatePriceTier(genre, (tags.amenity ?? '').toLowerCase());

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
      priceTier,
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

  // Sort closest first
  results.sort(
    (a, b) =>
      calculateDistanceKm(lat, lng, a.lat, a.lng) - calculateDistanceKm(lat, lng, b.lat, b.lng)
  );

  memoryCache.set(cacheKey, results);
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(results));
  } catch {
    // Ignore storage quota
  }

  return results;
}
