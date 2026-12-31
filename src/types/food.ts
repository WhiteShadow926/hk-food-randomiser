export type Language = 'zh' | 'en';

export type PriceTier = '<$50' | '$50-$100' | '$101-$200' | '$201+';

export type GenreId =
  | 'cha_chaan_teng'
  | 'dim_sum'
  | 'siu_mei'
  | 'noodles'
  | 'hotpot'
  | 'japanese'
  | 'thai'
  | 'taiwanese'
  | 'cafe_western'
  | 'dessert'
  | 'drinks'
  | 'bar_wine';

export type DistrictId =
  | 'central_sheung_wan'
  | 'wan_chai'
  | 'causeway_bay'
  | 'tst_jordan'
  | 'mong_kok'
  | 'sham_shui_po'
  | 'kwun_tong'
  | 'sha_tin';

export type RandomiserMode = 'genre' | 'spot';

export type CravingScope = 'all' | 'meals_only' | 'dessert_only' | 'drinks_only' | 'bar_only';

export type DistanceLimit = 'all' | 1 | 3 | 5;

export interface UserLocation {
  lat: number;
  lng: number;
  source: 'gps' | 'preset';
  labelZh?: string;
  labelEn?: string;
}

export interface FilterState {
  scope: CravingScope;
  district: DistrictId | 'all';
  genre: GenreId | 'all';
  priceTier: PriceTier | 'all';
  bookingOnly: boolean;
  risingOnly: boolean;
  maxDistanceKm: DistanceLimit;
  sortByDistance: boolean;
}

export interface GachaHistoryItem {
  key: string;
  kind: 'spot' | 'genre';
  spotId?: string;
  genreId: GenreId;
  titleZh: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  createdAt: number;
}

export interface Restaurant {
  id: string;
  nameZh: string;
  nameEn: string;
  signatureDishZh: string;
  signatureDishEn: string;
  genre: GenreId;
  district: DistrictId;
  customAreaZh?: string;
  customAreaEn?: string;
  matchedHub?: DistrictId | null;
  isLiveNearby?: boolean;
  priceTier: PriceTier;
  lat: number;
  lng: number;
  hasOpenRiceBooking: boolean;
  isRisingStar: boolean;
  risingBadgeZh?: string;
  risingBadgeEn?: string;
  openRiceUrl: string;
  vibeTagZh: string;
  vibeTagEn: string;
  baselineGrowthScore?: number;
  pulseCount30d?: number;
  risingScore?: number;
}
