import type { DistanceLimit, DistrictId, GenreId, Language, PriceTier } from '../types/food';

export const ALL_GENRES: GenreId[] = [
  'cha_chaan_teng',
  'dim_sum',
  'siu_mei',
  'noodles',
  'hotpot',
  'japanese',
  'thai',
  'taiwanese',
  'cafe_western',
  'dessert',
];

export const ALL_DISTRICTS: DistrictId[] = [
  'central_sheung_wan',
  'wan_chai',
  'causeway_bay',
  'tst_jordan',
  'mong_kok',
  'sham_shui_po',
  'kwun_tong',
  'sha_tin',
];

export const ALL_PRICE_TIERS: PriceTier[] = ['<$50', '$50-$100', '$101-$200', '$201+'];

export const ALL_DISTANCE_LIMITS: DistanceLimit[] = ['all', 1, 3, 5];

export const UI_COPY: Record<
  Language,
  {
    brandMain: string;
    brandSub: string;
    phasePill: string;
    marqueeTitle: string;
    gachaFreeCoin: string;
    gachaCoinSlot: string;
    gachaCrankHint: string;
    poolCount: (n: number) => string;
    modeGenre: string;
    modeGenreSub: string;
    modeSpot: string;
    modeSpotSub: string;
    spinGenreBtn: string;
    spinSpotBtn: string;
    spinningBtn: string;
    rerollBtn: string;
    stageCranking: string;
    stageDropping: string;
    stageCracking: string;
    genreJackpotLabel: string;
    pickOneFromGenreBtn: string;
    filterAllInGenreBtn: (n: number) => string;
    winnerTicketLabel: string;
    signatureLabel: string;
    openRiceBtn: string;
    openRiceBookBtn: string;
    googleMapsBtn: string;
    showOnMapBtn: string;
    bookingBadge: string;
    risingStarBadge: string;
    gachaIdlePrompt: string;
    zeroPoolTitle: string;
    zeroPoolSub: string;
    resetFiltersBtn: string;
    // Phase 3: GPS & Map
    locationTitle: string;
    locateGpsBtn: string;
    locatingBtn: string;
    liveGpsActive: string;
    presetPinPrefix: string;
    clearPinBtn: string;
    presetHint: string;
    gpsDeniedMsg: string;
    gpsUnsupportedMsg: string;
    gpsOutsideHkMsg: string;
    sortNearestLabel: string;
    sortFeaturedLabel: string;
    distanceLabel: string;
    distanceAny: string;
    distanceWalk1km: string;
    distance3km: string;
    distance5km: string;
    mapTitle: string;
    mapPinsCount: (n: number) => string;
    hideMapBtn: string;
    showMapBtn: string;
    youAreHereLabel: string;
    // Phase 4: Cloud & Pulse
    pulseBtn: string;
    pulsedBtn: string;
    cloudLiveBadge: string;
    localSeedBadge: string;
    // Shelves & Filters
    risingShelfTitle: string;
    risingShelfSub: string;
    filterRisingQuickBtn: string;
    filtersTitle: string;
    districtLabel: string;
    genreLabel: string;
    priceLabel: string;
    allDistricts: string;
    allGenres: string;
    allPrices: string;
    bookingToggle: string;
    risingToggle: string;
    showingCount: (shown: number, total: number) => string;
    gridTitle: string;
    gridEmptyTitle: string;
    gridEmptySub: string;
    footerNote: string;
  }
> = {
  zh: {
    brandMain: '小屁孩飯堂',
    brandSub: '香港美食隨機扭蛋機 • HK Food Gachapon',
    phasePill: 'Phase 4 雲端扭蛋版',
    marqueeTitle: '小屁孩豪華美食扭蛋機 • RASCAL DELUXE GACHA',
    gachaFreeCoin: 'HK$0 免費任扭',
    gachaCoinSlot: '免入銀仔',
    gachaCrankHint: '撳旋鈕扭蛋！',
    poolCount: (n) => `機內 ${n} 粒美食扭蛋`,
    modeGenre: '扭菜式蛋',
    modeGenreSub: '先扭今日想食乜菜系',
    modeSpot: '直接扭餐廳',
    modeSpotSub: '跌出餐廳 + 招牌菜',
    spinGenreBtn: '扭一粒今日菜式扭蛋！',
    spinSpotBtn: '扭一粒開飯餐廳扭蛋！',
    spinningBtn: '扭緊旋鈕⋯⋯ 扭蛋滾動中！',
    rerollBtn: '唔啱心水？再扭一粒！',
    stageCranking: '咔咔咔！旋鈕轉動中，扭蛋瘋狂洗牌⋯⋯',
    stageDropping: '咚！神秘美食扭蛋跌咗出嚟啦！',
    stageCracking: '嘭！扭蛋打開中，今日開飯主角係⋯⋯',
    genreJackpotLabel: '扭蛋開獎！今日心水菜式',
    pickOneFromGenreBtn: '喺呢類再扭一間餐廳！',
    filterAllInGenreBtn: (n) => `下面睇晒全部 (${n} 間)`,
    winnerTicketLabel: '小屁孩扭蛋開飯單',
    signatureLabel: '必食招牌菜',
    openRiceBtn: 'OpenRice 睇詳情',
    openRiceBookBtn: 'OpenRice 即時訂座',
    googleMapsBtn: 'Google Maps 帶路',
    showOnMapBtn: '地圖',
    bookingBadge: 'OpenRice 可訂座',
    risingStarBadge: '人氣急升',
    gachaIdlePrompt: '撳左邊金色旋鈕或者紅色大掣，即刻幫你扭一粒香港美食扭蛋！',
    zeroPoolTitle: '扭蛋機暫時無符合條件嘅扭蛋喎！',
    zeroPoolSub: '放鬆少少距離、地區、價錢或者訂座條件，即刻補滿扭蛋。',
    resetFiltersBtn: '一鍵重設篩選',
    // Phase 3: GPS & Map
    locationTitle: '即時定位 & 距離排序',
    locateGpsBtn: '用我而家 GPS 位置',
    locatingBtn: 'GPS 定位中⋯⋯',
    liveGpsActive: '已啟用即時 GPS 定位',
    presetPinPrefix: '模擬起點：',
    clearPinBtn: '清除定位',
    presetHint: '或一鍵揀個港鐵站做起點：',
    gpsDeniedMsg: '未能存取瀏覽器 GPS 權限 — 你可以一鍵揀下面任何一個港鐵站計距離！',
    gpsUnsupportedMsg: '呢部裝置暫時唔支援 GPS — 請揀下面港鐵站做起點。',
    gpsOutsideHkMsg: '偵測到你而家唔喺香港境內，已顯示實際距離；亦可以揀下面香港港鐵站模擬搵食！',
    sortNearestLabel: '由近至遠',
    sortFeaturedLabel: '精選排序',
    distanceLabel: '距離範圍',
    distanceAny: '不限距離',
    distanceWalk1km: '≤ 1 km 步行圈',
    distance3km: '≤ 3 km',
    distance5km: '≤ 5 km',
    mapTitle: '小屁孩香港搵食地圖 (OpenStreetMap)',
    mapPinsCount: (n) => `${n} 個美食座標`,
    hideMapBtn: '收起地圖',
    showMapBtn: '展開地圖',
    youAreHereLabel: '你喺呢度',
    // Phase 4: Cloud & Pulse
    pulseBtn: '食過超正',
    pulsedBtn: '今日已力推',
    cloudLiveBadge: '雲端人氣即時同步',
    localSeedBadge: '本地精選數據',
    // Shelves & Filters
    risingShelfTitle: '小屁孩人氣急升榜',
    risingShelfSub: '結合精選好評增長同食客「食過超正」即時力推，每週自動更新排名！',
    filterRisingQuickBtn: '只睇人氣急升',
    filtersTitle: '搵食篩選板',
    districtLabel: '地區',
    genreLabel: '菜式',
    priceLabel: '消費',
    allDistricts: '全港 8 大食區',
    allGenres: '全部 10 款菜式',
    allPrices: '不限價錢',
    bookingToggle: 'OpenRice 可訂座',
    risingToggle: '只睇人氣急升',
    showingCount: (shown, total) => `顯示 ${shown} / ${total} 間飯堂`,
    gridTitle: '全港精選飯堂一覽',
    gridEmptyTitle: '無符合條件嘅飯堂',
    gridEmptySub: '試下取消部分距離或篩選條件，睇返更多香港好嘢食！',
    footerNote: '小屁孩飯堂 • 100% 免費雲端香港美食扭蛋機 • Supabase + OpenStreetMap + 合規 OpenRice 連結',
  },
  en: {
    brandMain: '小屁孩飯堂',
    brandSub: 'Little Rascal Canteen • HK Food Gachapon',
    phasePill: 'Phase 4 Cloud Gacha',
    marqueeTitle: 'RASCAL DELUXE FOOD GACHAPON • 小屁孩扭蛋機',
    gachaFreeCoin: 'HK$0 FREE SPIN',
    gachaCoinSlot: 'NO COIN',
    gachaCrankHint: 'TAP CRANK!',
    poolCount: (n) => `${n} Capsules Inside`,
    modeGenre: 'Genre Capsule',
    modeGenreSub: 'Roll a craving first',
    modeSpot: 'Spot Capsule',
    modeSpotSub: 'Instant spot + dish',
    spinGenreBtn: 'Turn Crank for Genre Capsule!',
    spinSpotBtn: 'Turn Crank for Spot Capsule!',
    spinningBtn: 'Cranking & Tumbling...',
    rerollBtn: 'Roll Another Capsule!',
    stageCranking: 'Clack-clack! Turning crank & tumbling capsules...',
    stageDropping: 'Clunk! A mystery food capsule dropped out!',
    stageCracking: 'POP! Cracking open your HK meal capsule...',
    genreJackpotLabel: "Capsule Popped! Today's Craving",
    pickOneFromGenreBtn: 'Roll 1 Spot From This Genre!',
    filterAllInGenreBtn: (n) => `View All ${n} Below`,
    winnerTicketLabel: 'Gachapon Order Ticket',
    signatureLabel: 'Signature Dish',
    openRiceBtn: 'View on OpenRice',
    openRiceBookBtn: 'Book on OpenRice',
    googleMapsBtn: 'Open in Google Maps',
    showOnMapBtn: 'Map',
    bookingBadge: 'OpenRice Booking',
    risingStarBadge: 'Rising Star',
    gachaIdlePrompt: 'Tap the golden gachapon crank or the big red button to drop a mystery HK food capsule!',
    zeroPoolTitle: 'No capsules match these filters!',
    zeroPoolSub: 'Loosen your distance, district, budget, or booking filters to refill the dome.',
    resetFiltersBtn: 'Reset Filters',
    // Phase 3: GPS & Map
    locationTitle: 'Live GPS & Distance Sorting',
    locateGpsBtn: 'Use My Live GPS',
    locatingBtn: 'Locating GPS...',
    liveGpsActive: 'Live GPS Active',
    presetPinPrefix: 'Start Pin: ',
    clearPinBtn: 'Clear Pin',
    presetHint: 'Or pick an HK MTR hub start point:',
    gpsDeniedMsg: 'GPS permission was denied — tap any HK MTR hub below to calculate distances!',
    gpsUnsupportedMsg: 'Geolocation is not supported on this device — pick an HK hub below.',
    gpsOutsideHkMsg: 'Detected outside Hong Kong — showing real distances, or tap an HK MTR hub below to test nearby spots!',
    sortNearestLabel: 'Nearest First',
    sortFeaturedLabel: 'Featured Order',
    distanceLabel: 'Distance Radius',
    distanceAny: 'Any Distance',
    distanceWalk1km: '≤ 1 km Walk',
    distance3km: '≤ 3 km',
    distance5km: '≤ 5 km',
    mapTitle: 'Rascal HK Food Map (OpenStreetMap)',
    mapPinsCount: (n) => `${n} map pins`,
    hideMapBtn: 'Hide Map',
    showMapBtn: 'Show Map',
    youAreHereLabel: 'You are here',
    // Phase 4: Cloud & Pulse
    pulseBtn: 'Loved It',
    pulsedBtn: 'Loved Today',
    cloudLiveBadge: 'Supabase Cloud Live',
    localSeedBadge: 'Curated Seed Mode',
    // Shelves & Filters
    risingShelfTitle: 'Rascal Rising Stars',
    risingShelfSub: 'Powered by curated momentum snapshots + live diner "Loved It" pulses, refreshed weekly!',
    filterRisingQuickBtn: 'Filter Rising Only',
    filtersTitle: 'Smart HK Filters',
    districtLabel: 'District',
    genreLabel: 'Cuisine',
    priceLabel: 'Budget',
    allDistricts: 'All 8 HK Hubs',
    allGenres: 'All 10 Genres',
    allPrices: 'Any Budget',
    bookingToggle: 'OpenRice Booking',
    risingToggle: 'Rising Stars Only',
    showingCount: (shown, total) => `Showing ${shown} of ${total} spots`,
    gridTitle: 'Curated Hong Kong Canteen List',
    gridEmptyTitle: 'No restaurants match this combo',
    gridEmptySub: 'Reset or relax one of the distance or cuisine filters above.',
    footerNote: '小屁孩飯堂 (Little Rascal Canteen) • 100% Free Cloud HK Food Gachapon • Supabase + OpenStreetMap + OpenRice',
  },
};

export const GENRE_LABELS: Record<
  GenreId,
  { zh: string; en: string; bgClass: string; hexColor: string; shortEmoji: string }
> = {
  cha_chaan_teng: { zh: '茶餐廳', en: 'Cha Chaan Teng', bgClass: 'bg-[#FACC15]', hexColor: '#FACC15', shortEmoji: '🥖' },
  dim_sum: { zh: '點心', en: 'Dim Sum', bgClass: 'bg-[#FDE68A]', hexColor: '#FDE68A', shortEmoji: '🥟' },
  siu_mei: { zh: '燒味', en: 'Siu Mei', bgClass: 'bg-[#FCA5A5]', hexColor: '#FCA5A5', shortEmoji: '🍗' },
  noodles: { zh: '粉麵 / 車仔麵', en: 'Noodles / Cart', bgClass: 'bg-[#FDBA74]', hexColor: '#FDBA74', shortEmoji: '🍜' },
  hotpot: { zh: '火鍋 / 打邊爐', en: 'Hotpot', bgClass: 'bg-[#F87171]', hexColor: '#F87171', shortEmoji: '🍲' },
  japanese: { zh: '日本菜 / 拉麵', en: 'Japanese / Ramen', bgClass: 'bg-[#93C5FD]', hexColor: '#93C5FD', shortEmoji: '🍥' },
  thai: { zh: '泰國菜', en: 'Thai', bgClass: 'bg-[#6EE7B7]', hexColor: '#6EE7B7', shortEmoji: '🌶️' },
  taiwanese: { zh: '台灣菜', en: 'Taiwanese', bgClass: 'bg-[#C4B5FD]', hexColor: '#C4B5FD', shortEmoji: '🧋' },
  cafe_western: { zh: '西式 / Cafe', en: 'Cafe / Western', bgClass: 'bg-[#A5F3FC]', hexColor: '#A5F3FC', shortEmoji: '🥐' },
  dessert: { zh: '糖水 / 甜品', en: 'Tong Sui / Dessert', bgClass: 'bg-[#F9A8D4]', hexColor: '#F9A8D4', shortEmoji: '🍧' },
};

export const DISTRICT_LABELS: Record<DistrictId, { zh: string; en: string }> = {
  central_sheung_wan: { zh: '中環 / 上環', en: 'Central / Sheung Wan' },
  wan_chai: { zh: '灣仔', en: 'Wan Chai' },
  causeway_bay: { zh: '銅鑼灣', en: 'Causeway Bay' },
  tst_jordan: { zh: '尖沙咀 / 佐敦', en: 'TST / Jordan' },
  mong_kok: { zh: '旺角 / 太子', en: 'Mong Kok / Prince Edward' },
  sham_shui_po: { zh: '深水埗', en: 'Sham Shui Po' },
  kwun_tong: { zh: '觀塘', en: 'Kwun Tong' },
  sha_tin: { zh: '沙田', en: 'Sha Tin' },
};
