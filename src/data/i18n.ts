import type { DistrictId, GenreId, Language } from '../types/food';

export const UI_COPY: Record<
  Language,
  {
    brandMain: string;
    brandSub: string;
    phasePill: string;
    heroTag: string;
    heroTitle: string;
    heroSubtitle: string;
    spinButton: string;
    spinningButton: string;
    rerollButton: string;
    todaysPick: string;
    signatureLabel: string;
    openRiceBtn: string;
    bookingBadge: string;
    risingStarBadge: string;
    gridTitle: string;
    gridSubtitle: string;
    emptyPrompt: string;
    footerNote: string;
    clickToInspect: string;
  }
> = {
  zh: {
    brandMain: '香港食乜好',
    brandSub: 'HK Food Randomiser',
    phasePill: 'Phase 1 雲端上線版',
    heroTag: '每日救星 • 茶餐廳波普風',
    heroTitle: '唔知食乜好？一撳幫你決定！',
    heroSubtitle: '精選香港人氣地區美食，一鍵隨機抽出今日心水餐廳同招牌菜。',
    spinButton: '幫我揀今日食乜！',
    spinningButton: '轉緊餐牌⋯⋯',
    rerollButton: '唔啱心水？再抽過！',
    todaysPick: '今日推介',
    signatureLabel: '必食招牌',
    openRiceBtn: '去 OpenRice 睇詳情',
    bookingBadge: 'OpenRice 可訂座',
    risingStarBadge: '人氣急升',
    gridTitle: '精選香港食肆預覽（12 間起跳）',
    gridSubtitle: 'Phase 2 將擴展至 50+ 間餐廳、三輪拉霸隨機機同地區/價錢篩選！',
    emptyPrompt: '撳上面紅色大掣，即刻抽你今日嘅香港美食！',
    footerNote: '100% 免費香港美食隨機神器 • Phase 1 Live Preview • 零爬蟲合規連結',
    clickToInspect: '撳卡預覽',
  },
  en: {
    brandMain: 'HK Food Randomiser',
    brandSub: '香港食乜好',
    phasePill: 'Phase 1 Cloud Live',
    heroTag: 'Daily Craving Solver • Cha Chaan Teng Pop-Art',
    heroTitle: "Can't decide what to eat in HK?",
    heroSubtitle:
      'Tap once to spin a curated Hong Kong spot and signature dish across the city’s top foodie hubs.',
    spinButton: "Spin Today's HK Bite!",
    spinningButton: 'Shuffling Menu...',
    rerollButton: 'Spin Another Spot!',
    todaysPick: "Today's Winner",
    signatureLabel: 'Signature Dish',
    openRiceBtn: 'View on OpenRice',
    bookingBadge: 'OpenRice Booking',
    risingStarBadge: 'Rising Star',
    gridTitle: 'Starter HK Foodie Picks (12 Curated Spots)',
    gridSubtitle:
      'Phase 2 brings 50+ spots, the animated 3-reel food slot switcher, and district/price/booking filters.',
    emptyPrompt: 'Hit the big red button above to spin your next Hong Kong meal!',
    footerNote: '100% Free HK Food Randomiser • Phase 1 Live Preview • Compliant Direct Links',
    clickToInspect: 'Tap to spotlight',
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
