import type { DistrictId, GenreId, Language, PriceTier } from '../types/food';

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

export const UI_COPY: Record<
  Language,
  {
    brandMain: string;
    brandSub: string;
    phasePill: string;
    marqueeTitle: string;
    poolCount: (n: number) => string;
    modeGenre: string;
    modeGenreSub: string;
    modeSpot: string;
    modeSpotSub: string;
    reelGenre1: string;
    reelGenre2: string;
    reelGenre3: string;
    reelSpot1: string;
    reelSpot2: string;
    reelSpot3: string;
    spinGenreBtn: string;
    spinSpotBtn: string;
    spinningBtn: string;
    rerollBtn: string;
    genreJackpotLabel: string;
    pickOneFromGenreBtn: string;
    filterAllInGenreBtn: (n: number) => string;
    winnerTicketLabel: string;
    signatureLabel: string;
    openRiceBtn: string;
    bookingBadge: string;
    risingStarBadge: string;
    slotIdlePrompt: string;
    zeroPoolTitle: string;
    zeroPoolSub: string;
    resetFiltersBtn: string;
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
    brandSub: '香港美食隨機抽選器 • HK Food Randomiser',
    phasePill: 'Phase 2 拉霸登場',
    marqueeTitle: '小屁孩三輪美食拉霸機 • RASCAL FOOD SLOT',
    poolCount: (n) => `抽選池：${n} 間飯堂`,
    modeGenre: '揀菜式',
    modeGenreSub: '先抽想食乜菜系',
    modeSpot: '直接揀餐廳',
    modeSpotSub: '一鍵出埋招牌菜',
    reelGenre1: '第一輪',
    reelGenre2: '第二輪',
    reelGenre3: '第三輪',
    reelSpot1: '地區 Hub',
    reelSpot2: '菜式 Genre',
    reelSpot3: '消費 & 招牌',
    spinGenreBtn: '拉霸抽今日菜式！',
    spinSpotBtn: '拉霸直接揀飯堂！',
    spinningBtn: '三輪狂轉中⋯⋯',
    rerollBtn: '唔啱心水？再拉過！',
    genreJackpotLabel: '三連中！今日心水菜式',
    pickOneFromGenreBtn: '喺呢類隨機抽一間！',
    filterAllInGenreBtn: (n) => `下面睇晒全部 (${n} 間)`,
    winnerTicketLabel: '小屁孩開飯單',
    signatureLabel: '必食招牌菜',
    openRiceBtn: '去 OpenRice 睇詳情 / 訂座',
    bookingBadge: 'OpenRice 可訂座',
    risingStarBadge: '人氣急升',
    slotIdlePrompt: '撳紅色拉霸大掣，三輪轉出今日香港開飯好去處！',
    zeroPoolTitle: '呢個篩選組合暫時搵唔到飯堂喎！',
    zeroPoolSub: '放鬆少少地區、價錢或者訂座條件，即刻有得抽。',
    resetFiltersBtn: '一鍵重設篩選',
    risingShelfTitle: '小屁孩人氣急升榜',
    risingShelfSub: '精選近期話題度同好評急升嘅香港必試飯堂，撳卡即刻睇開飯單！',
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
    gridEmptySub: '試下取消部分篩選條件，睇返更多香港好嘢食！',
    footerNote: '小屁孩飯堂 • 100% 免費雲端香港美食隨機神器 • 零爬蟲合規 OpenRice 連結',
  },
  en: {
    brandMain: '小屁孩飯堂',
    brandSub: 'Little Rascal Canteen • HK Food Randomiser',
    phasePill: 'Phase 2 Slot Live',
    marqueeTitle: 'RASCAL 3-REEL FOOD SLOT • 小屁孩拉霸機',
    poolCount: (n) => `Spin Pool: ${n} spots`,
    modeGenre: 'Pick Genre',
    modeGenreSub: 'Spin a craving first',
    modeSpot: 'Pick Spot & Dish',
    modeSpotSub: 'Instant restaurant match',
    reelGenre1: 'Reel 1',
    reelGenre2: 'Reel 2',
    reelGenre3: 'Reel 3',
    reelSpot1: 'District',
    reelSpot2: 'Cuisine',
    reelSpot3: 'Budget & Dish',
    spinGenreBtn: 'Spin a Cuisine Genre!',
    spinSpotBtn: 'Spin a Spot & Dish!',
    spinningBtn: 'Reels Spinning...',
    rerollBtn: 'Spin Again!',
    genreJackpotLabel: "3-of-a-Kind! Today's Craving",
    pickOneFromGenreBtn: 'Pick 1 Spot From This Genre!',
    filterAllInGenreBtn: (n) => `View All ${n} Below`,
    winnerTicketLabel: 'Rascal Order Ticket',
    signatureLabel: 'Signature Dish',
    openRiceBtn: 'View / Book on OpenRice',
    bookingBadge: 'OpenRice Booking',
    risingStarBadge: 'Rising Star',
    slotIdlePrompt: 'Hit the big red lever button to spin the 3 cartoon reels for your next HK meal!',
    zeroPoolTitle: 'No spots match these filters yet!',
    zeroPoolSub: 'Loosen your district, budget, or booking filters to unlock the reels.',
    resetFiltersBtn: 'Reset Filters',
    risingShelfTitle: 'Rascal Rising Stars',
    risingShelfSub: 'Curated Hong Kong spots seeing strong recent review buzz — tap any card to spotlight.',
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
    gridEmptySub: 'Reset or relax one of the filters above to discover more HK bites.',
    footerNote: '小屁孩飯堂 (Little Rascal Canteen) • 100% Free Cloud HK Food Randomiser • Compliant OpenRice Links',
  },
};

export const GENRE_LABELS: Record<
  GenreId,
  { zh: string; en: string; bgClass: string }
> = {
  cha_chaan_teng: { zh: '茶餐廳', en: 'Cha Chaan Teng', bgClass: 'bg-[#FACC15]' },
  dim_sum: { zh: '點心', en: 'Dim Sum', bgClass: 'bg-[#FDE68A]' },
  siu_mei: { zh: '燒味', en: 'Siu Mei', bgClass: 'bg-[#FCA5A5]' },
  noodles: { zh: '粉麵 / 車仔麵', en: 'Noodles / Cart', bgClass: 'bg-[#FDBA74]' },
  hotpot: { zh: '火鍋 / 打邊爐', en: 'Hotpot', bgClass: 'bg-[#F87171]' },
  japanese: { zh: '日本菜 / 拉麵', en: 'Japanese / Ramen', bgClass: 'bg-[#93C5FD]' },
  thai: { zh: '泰國菜', en: 'Thai', bgClass: 'bg-[#6EE7B7]' },
  taiwanese: { zh: '台灣菜', en: 'Taiwanese', bgClass: 'bg-[#C4B5FD]' },
  cafe_western: { zh: '西式 / Cafe', en: 'Cafe / Western', bgClass: 'bg-[#A5F3FC]' },
  dessert: { zh: '糖水 / 甜品', en: 'Tong Sui / Dessert', bgClass: 'bg-[#F9A8D4]' },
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
