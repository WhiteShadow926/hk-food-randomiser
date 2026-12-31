import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {
  CalendarCheck,
  ClipboardList,
  Crosshair,
  ExternalLink,
  Filter,
  Flame,
  ListChecks,
  Loader2,
  Lock,
  MapPin,
  Navigation,
  Radio,
  RotateCcw,
  Sparkles,
  Target,
  ThumbsUp,
  Trash2,
  Unlock,
  Utensils,
  Wine,
  X,
} from 'lucide-react';
import {
  ALL_DISTRICTS,
  ALL_GENRES,
  DISTRICT_LABELS,
  GENRE_LABELS,
  UI_COPY,
  matchesCravingScope,
} from '../data/i18n';
import type {
  CravingScope,
  DistrictId,
  FilterState,
  GachaHistoryItem,
  GenreId,
  Language,
  RandomiserMode,
  Restaurant,
  UserLocation,
} from '../types/food';
import {
  HK_HUB_PRESETS,
  formatDistance,
  formatWalkEstimate,
  getSpotAreaLabel,
} from '../utils/geo';
import { getGoogleMapsUrl, getOpenRiceUrl } from '../utils/links';
import { GenreFoodIcon, MilkTeaIcon, PineappleBunIcon } from './FoodIcons';

interface GachaponMachineProps {
  lang: Language;
  mode: RandomiserMode;
  onModeChange: (mode: RandomiserMode) => void;
  allRestaurants: Restaurant[];
  filteredRestaurants: Restaurant[];
  filters: FilterState;
  userLocation: UserLocation | null;
  distanceBySpotId: Record<string, number>;
  isScanningNearby: boolean;
  within3kmCount: number;
  selectedSpot: Restaurant | null;
  pulsedIds: Set<string>;
  history: GachaHistoryItem[];
  onSelectSpot: (spot: Restaurant) => void;
  onPulseSpot: (spot: Restaurant) => void;
  onAddHistory: (item: GachaHistoryItem) => void;
  onRemoveHistory: (key: string) => void;
  onClearHistory: () => void;
  onChangeFilters: Dispatch<SetStateAction<FilterState>>;
  onRequestLocation: () => void;
  onSelectPresetLocation: (preset: {
    lat: number;
    lng: number;
    labelZh: string;
    labelEn: string;
  }) => void;
  onApplyGenreFilter: (genre: GenreId) => void;
  onResetFilters: () => void;
}

type GachaStage = 'idle' | 'cranking' | 'dropping' | 'cracking' | 'revealed';
type SideTab = 'pool' | 'history';

interface DomeCapsule {
  id: number;
  genre: GenreId;
  shellColor: string;
  left: string;
  top: string;
  rotate: number;
  size: 'lg' | 'xl';
  zIndex: number;
  vortexClass: string;
  delayMs: number;
}

const PACKED_DOME_CAPSULES: DomeCapsule[] = [
  { id: 1, genre: 'cha_chaan_teng', shellColor: '#FACC15', left: '-2%', top: '2%', rotate: -18, size: 'lg', zIndex: 10, vortexClass: 'animate-vortex-1', delayMs: 0 },
  { id: 2, genre: 'dim_sum', shellColor: '#EF4444', left: '16%', top: '-2%', rotate: 14, size: 'xl', zIndex: 10, vortexClass: 'animate-vortex-2', delayMs: 45 },
  { id: 3, genre: 'siu_mei', shellColor: '#10B981', left: '36%', top: '-1%', rotate: -10, size: 'xl', zIndex: 10, vortexClass: 'animate-vortex-3', delayMs: 90 },
  { id: 4, genre: 'japanese', shellColor: '#60A5FA', left: '56%', top: '-2%', rotate: 18, size: 'xl', zIndex: 10, vortexClass: 'animate-vortex-4', delayMs: 30 },
  { id: 5, genre: 'bar_wine', shellColor: '#E11D48', left: '75%', top: '1%', rotate: -14, size: 'lg', zIndex: 10, vortexClass: 'animate-vortex-1', delayMs: 75 },
  { id: 6, genre: 'drinks', shellColor: '#A78BFA', left: '84%', top: '18%', rotate: 22, size: 'lg', zIndex: 10, vortexClass: 'animate-vortex-2', delayMs: 110 },
  { id: 7, genre: 'thai', shellColor: '#34D399', left: '-4%', top: '24%', rotate: 12, size: 'lg', zIndex: 10, vortexClass: 'animate-vortex-3', delayMs: 55 },
  { id: 8, genre: 'noodles', shellColor: '#FB923C', left: '7%', top: '22%', rotate: -15, size: 'xl', zIndex: 14, vortexClass: 'animate-vortex-4', delayMs: 20 },
  { id: 9, genre: 'hotpot', shellColor: '#EF4444', left: '26%', top: '20%', rotate: 16, size: 'xl', zIndex: 14, vortexClass: 'animate-vortex-1', delayMs: 85 },
  { id: 10, genre: 'cafe_western', shellColor: '#38BDF8', left: '46%', top: '21%', rotate: -12, size: 'xl', zIndex: 14, vortexClass: 'animate-vortex-2', delayMs: 40 },
  { id: 11, genre: 'drinks', shellColor: '#C084FC', left: '65%', top: '22%', rotate: 19, size: 'xl', zIndex: 14, vortexClass: 'animate-vortex-3', delayMs: 100 },
  { id: 12, genre: 'dim_sum', shellColor: '#F472B6', left: '-2%', top: '47%', rotate: -8, size: 'xl', zIndex: 18, vortexClass: 'animate-vortex-2', delayMs: 65 },
  { id: 13, genre: 'thai', shellColor: '#10B981', left: '16%', top: '45%', rotate: 15, size: 'xl', zIndex: 18, vortexClass: 'animate-vortex-4', delayMs: 15 },
  { id: 14, genre: 'japanese', shellColor: '#60A5FA', left: '35%', top: '44%', rotate: -16, size: 'xl', zIndex: 18, vortexClass: 'animate-vortex-1', delayMs: 95 },
  { id: 15, genre: 'taiwanese', shellColor: '#A78BFA', left: '54%', top: '45%', rotate: 11, size: 'xl', zIndex: 18, vortexClass: 'animate-vortex-3', delayMs: 50 },
  { id: 16, genre: 'bar_wine', shellColor: '#FB7185', left: '74%', top: '44%', rotate: -19, size: 'xl', zIndex: 18, vortexClass: 'animate-vortex-2', delayMs: 120 },
  { id: 17, genre: 'hotpot', shellColor: '#EF4444', left: '2%', top: '69%', rotate: 10, size: 'xl', zIndex: 22, vortexClass: 'animate-vortex-3', delayMs: 35 },
  { id: 18, genre: 'cha_chaan_teng', shellColor: '#FACC15', left: '19%', top: '71%', rotate: -12, size: 'xl', zIndex: 22, vortexClass: 'animate-vortex-1', delayMs: 70 },
  { id: 19, genre: 'noodles', shellColor: '#34D399', left: '37%', top: '69%', rotate: 14, size: 'xl', zIndex: 22, vortexClass: 'animate-vortex-4', delayMs: 10 },
  { id: 20, genre: 'dessert', shellColor: '#F472B6', left: '55%', top: '70%', rotate: -15, size: 'xl', zIndex: 22, vortexClass: 'animate-vortex-2', delayMs: 80 },
  { id: 21, genre: 'cafe_western', shellColor: '#38BDF8', left: '72%', top: '68%', rotate: 13, size: 'xl', zIndex: 22, vortexClass: 'animate-vortex-1', delayMs: 60 },
  { id: 22, genre: 'drinks', shellColor: '#FACC15', left: '84%', top: '60%', rotate: -20, size: 'lg', zIndex: 20, vortexClass: 'animate-vortex-4', delayMs: 105 },
];

const CONFETTI_SPECS = [
  { color: '#FACC15', tx: '-58px', ty: '-52px', size: 12, delay: '0ms' },
  { color: '#EF4444', tx: '60px', ty: '-48px', size: 11, delay: '30ms' },
  { color: '#10B981', tx: '-68px', ty: '8px', size: 10, delay: '50ms' },
  { color: '#60A5FA', tx: '68px', ty: '12px', size: 12, delay: '20ms' },
  { color: '#F472B6', tx: '-42px', ty: '52px', size: 10, delay: '60ms' },
  { color: '#A78BFA', tx: '48px', ty: '48px', size: 11, delay: '40ms' },
  { color: '#FB923C', tx: '0px', ty: '-68px', size: 12, delay: '10ms' },
  { color: '#FACC15', tx: '0px', ty: '64px', size: 10, delay: '70ms' },
];

function TwoToneCapsule({
  genre,
  shellColor,
  size = 'lg',
}: {
  genre: GenreId;
  shellColor: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const dim =
    size === 'xl'
      ? 'w-16 h-16 sm:w-[68px] sm:h-[68px]'
      : size === 'lg'
        ? 'w-14 h-14 sm:w-16 sm:h-16'
        : size === 'md'
          ? 'w-14 h-14'
          : 'w-11 h-11';
  const iconDim =
    size === 'xl'
      ? 'w-8 h-8 sm:w-9 sm:h-9'
      : size === 'lg'
        ? 'w-7 h-7 sm:w-8 sm:h-8'
        : size === 'md'
          ? 'w-7 h-7'
          : 'w-5 h-5';

  return (
    <div
      className={`${dim} rounded-full border-[3px] border-[#1E1B18] shadow-[2.5px_2.5px_0px_#1E1B18] overflow-hidden relative flex flex-col select-none bg-white`}
    >
      <div className="h-1/2 w-full bg-gradient-to-b from-white via-[#FFFDF7] to-[#FEF3C7]/45 flex items-end justify-center relative overflow-hidden">
        <div className="translate-y-2">
          <GenreFoodIcon genre={genre} className={iconDim} />
        </div>
        <span className="absolute top-1.5 left-2.5 w-4 h-2 rounded-full bg-white opacity-95 -rotate-25" />
      </div>
      <div className="h-[3px] w-full bg-[#1E1B18] shrink-0 relative flex items-center justify-center">
        <span className="w-2.5 h-2.5 rounded-full bg-[#FFFBEB] border-[2px] border-[#1E1B18] z-10" />
      </div>
      <div
        className="flex-1 w-full relative overflow-hidden"
        style={{ backgroundColor: shellColor }}
      >
        <span className="absolute inset-x-0 bottom-0 h-2.5 bg-black/15" />
        <span className="absolute bottom-1.5 right-2.5 w-3 h-1.5 rounded-full bg-white/50 -rotate-12" />
      </div>
    </div>
  );
}

export function GachaponMachine({
  lang,
  mode,
  onModeChange,
  allRestaurants,
  filteredRestaurants,
  filters,
  userLocation,
  distanceBySpotId,
  isScanningNearby,
  within3kmCount,
  selectedSpot,
  pulsedIds,
  history,
  onSelectSpot,
  onPulseSpot,
  onAddHistory,
  onRemoveHistory,
  onClearHistory,
  onChangeFilters,
  onRequestLocation,
  onSelectPresetLocation,
  onApplyGenreFilter,
  onResetFilters,
}: GachaponMachineProps) {
  const t = UI_COPY[lang];

  const [sideTab, setSideTab] = useState<SideTab>('pool');

  const excludedSpotIds = useMemo(() => {
    const set = new Set<string>();
    for (const h of history) {
      if (h.kind === 'spot' && h.spotId) set.add(h.spotId);
    }
    return set;
  }, [history]);

  const excludedGenreIds = useMemo(() => {
    const set = new Set<GenreId>();
    for (const h of history) {
      if (h.kind === 'genre') set.add(h.genreId);
    }
    return set;
  }, [history]);

  const genreModeAllMatching = useMemo(() => {
    if (filters.maxDistanceKm !== 'all' && !userLocation) return [];
    return allRestaurants.filter((spot) => {
      if (!matchesCravingScope(spot.genre, filters.scope)) return false;
      if (filters.district !== 'all') {
        const spotDistrict = spot.isLiveNearby ? spot.matchedHub : spot.district;
        if (spotDistrict !== filters.district) return false;
      }
      if (filters.priceTier !== 'all' && spot.priceTier !== filters.priceTier) return false;
      if (filters.bookingOnly && !spot.hasOpenRiceBooking) return false;
      if (filters.risingOnly && !spot.isRisingStar) return false;
      if (userLocation && filters.maxDistanceKm !== 'all') {
        const dist = distanceBySpotId[spot.id];
        if (dist === undefined || dist > filters.maxDistanceKm) return false;
      }
      return true;
    });
  }, [
    allRestaurants,
    filters.scope,
    filters.district,
    filters.priceTier,
    filters.bookingOnly,
    filters.risingOnly,
    filters.maxDistanceKm,
    userLocation,
    distanceBySpotId,
  ]);

  const genreModeAvailableSpots = useMemo(
    () => genreModeAllMatching.filter((spot) => !excludedSpotIds.has(spot.id)),
    [genreModeAllMatching, excludedSpotIds]
  );

  const eligibleGenres = useMemo(() => {
    const withSpots = new Set<GenreId>();
    for (const spot of genreModeAvailableSpots) {
      withSpots.add(spot.genre);
    }
    return ALL_GENRES.filter((g) => withSpots.has(g) && !excludedGenreIds.has(g));
  }, [genreModeAvailableSpots, excludedGenreIds]);

  const availableSpotPool = useMemo(
    () => filteredRestaurants.filter((spot) => !excludedSpotIds.has(spot.id)),
    [filteredRestaurants, excludedSpotIds]
  );

  const [stage, setStage] = useState<GachaStage>('idle');
  const [crankRotation, setCrankRotation] = useState(0);
  const [activeCapsuleGenre, setActiveCapsuleGenre] = useState<GenreId>('cha_chaan_teng');
  const [winningGenre, setWinningGenre] = useState<GenreId | null>(null);
  const [rollNonce, setRollNonce] = useState(0);

  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  // Auto-clear stale winningGenre if filters change and exclude it
  useEffect(() => {
    if (winningGenre && !genreModeAllMatching.some((s) => s.genre === winningGenre)) {
      setWinningGenre(null);
    }
  }, [genreModeAllMatching, winningGenre]);

  const isAnimating = stage === 'cranking' || stage === 'dropping' || stage === 'cracking';

  const handleModeSwitch = (nextMode: RandomiserMode) => {
    if (nextMode === mode) return;
    clearAllTimers();
    setStage('idle');
    onModeChange(nextMode);
  };

  const handleScopeSelect = (nextScope: CravingScope) => {
    onChangeFilters((prev) => ({
      ...prev,
      scope: nextScope,
      genre: 'all',
    }));
    if (
      (nextScope === 'dessert_only' || nextScope === 'drinks_only' || nextScope === 'bar_only') &&
      mode === 'genre'
    ) {
      clearAllTimers();
      setStage('idle');
      onModeChange('spot');
    }
  };

  const activeScopeBadge = useMemo(() => {
    switch (filters.scope) {
      case 'meals_only':
        return { emoji: '🍱', label: t.scopeMealsBadge };
      case 'dessert_only':
        return { emoji: '🍧', label: t.scopeDessertBadge };
      case 'drinks_only':
        return { emoji: '🧋', label: t.scopeDrinksBadge };
      case 'bar_only':
        return { emoji: '🍷', label: t.scopeBarBadge };
      default:
        return null;
    }
  }, [filters.scope, t]);

  const totalFilterMatching =
    mode === 'genre' ? genreModeAllMatching.length : filteredRestaurants.length;
  const activePoolCount = mode === 'genre' ? eligibleGenres.length : availableSpotPool.length;
  const isExhaustedByHistory = totalFilterMatching > 0 && activePoolCount === 0;

  const winningGenreAvailableSpots = useMemo(() => {
    if (!winningGenre) return [];
    const list = genreModeAvailableSpots.filter((s) => s.genre === winningGenre);
    if (userLocation && filters.sortByDistance) {
      return [...list].sort(
        (a, b) => (distanceBySpotId[a.id] ?? 9999) - (distanceBySpotId[b.id] ?? 9999)
      );
    }
    return list;
  }, [winningGenre, genreModeAvailableSpots, userLocation, filters.sortByDistance, distanceBySpotId]);

  const isLocationLocked = filters.district !== 'all' || filters.maxDistanceKm !== 'all';

  const lockedLocationLabel = useMemo(() => {
    const parts: string[] = [];
    if (filters.district !== 'all') {
      parts.push(DISTRICT_LABELS[filters.district][lang]);
    }
    if (filters.maxDistanceKm !== 'all') {
      parts.push(
        filters.maxDistanceKm === 1
          ? t.lockNearby1km
          : filters.maxDistanceKm === 3
            ? t.lockNearby3km
            : `≤${filters.maxDistanceKm}km`
      );
    }
    return parts.join(' • ');
  }, [filters.district, filters.maxDistanceKm, lang, t]);

  const handleLockDistrict = (district: DistrictId | 'all') => {
    onChangeFilters((prev) => ({
      ...prev,
      district,
      maxDistanceKm: 'all',
    }));
  };

  const handleLockNearby = (km: 1 | 3) => {
    if (!userLocation) {
      onRequestLocation();
      onChangeFilters((prev) => ({
        ...prev,
        district: 'all',
        maxDistanceKm: km,
      }));
      return;
    }
    onChangeFilters((prev) => ({
      ...prev,
      district: 'all',
      maxDistanceKm: prev.maxDistanceKm === km ? 'all' : km,
    }));
  };

  const handleUnlockLocation = () => {
    onChangeFilters((prev) => ({
      ...prev,
      district: 'all',
      maxDistanceKm: 'all',
    }));
  };

  const needsLocationForDistance =
    filters.maxDistanceKm !== 'all' && !userLocation && !isScanningNearby;

  const handleTurnCrank = () => {
    if (isAnimating || activePoolCount === 0) return;

    clearAllTimers();
    setRollNonce((n) => n + 1);
    setCrankRotation((deg) => deg + 720);
    setStage('cranking');

    if (mode === 'genre') {
      const targetGenre = eligibleGenres[Math.floor(Math.random() * eligibleGenres.length)];

      const t1 = window.setTimeout(() => {
        setActiveCapsuleGenre(targetGenre);
        setStage('dropping');
      }, 660);

      const t2 = window.setTimeout(() => {
        setStage('cracking');
      }, 1180);

      const t3 = window.setTimeout(() => {
        setWinningGenre(targetGenre);
        setStage('revealed');
        onAddHistory({
          key: `genre-${targetGenre}-${Date.now()}`,
          kind: 'genre',
          genreId: targetGenre,
          titleZh: GENRE_LABELS[targetGenre].zh,
          titleEn: GENRE_LABELS[targetGenre].en,
          subtitleZh: isLocationLocked ? `${t.lockedPrefix}${lockedLocationLabel}` : t.unlockedAllHk,
          subtitleEn: isLocationLocked ? `${t.lockedPrefix}${lockedLocationLabel}` : t.unlockedAllHk,
          createdAt: Date.now(),
        });
      }, 1720);

      timersRef.current.push(t1, t2, t3);
      return;
    }

    const targetSpot = availableSpotPool[Math.floor(Math.random() * availableSpotPool.length)];

    const t1 = window.setTimeout(() => {
      setActiveCapsuleGenre(targetSpot.genre);
      setStage('dropping');
    }, 660);

    const t2 = window.setTimeout(() => {
      setStage('cracking');
    }, 1180);

    const t3 = window.setTimeout(() => {
      onSelectSpot(targetSpot);
      setStage('revealed');
      onAddHistory({
        key: `spot-${targetSpot.id}-${Date.now()}`,
        kind: 'spot',
        spotId: targetSpot.id,
        genreId: targetSpot.genre,
        titleZh: targetSpot.nameZh,
        titleEn: targetSpot.nameEn,
        subtitleZh: `${getSpotAreaLabel(targetSpot, 'zh', DISTRICT_LABELS)} • ${targetSpot.priceTier}`,
        subtitleEn: `${getSpotAreaLabel(targetSpot, 'en', DISTRICT_LABELS)} • ${targetSpot.priceTier}`,
        createdAt: Date.now(),
      });
    }, 1720);

    timersRef.current.push(t1, t2, t3);
  };

  const handlePickOneFromWinningGenre = () => {
    if (winningGenreAvailableSpots.length === 0) return;
    const pick =
      winningGenreAvailableSpots[Math.floor(Math.random() * winningGenreAvailableSpots.length)];
    setActiveCapsuleGenre(pick.genre);
    onSelectSpot(pick);
    setStage('revealed');
    onAddHistory({
      key: `spot-${pick.id}-${Date.now()}`,
      kind: 'spot',
      spotId: pick.id,
      genreId: pick.genre,
      titleZh: pick.nameZh,
      titleEn: pick.nameEn,
      subtitleZh: `${getSpotAreaLabel(pick, 'zh', DISTRICT_LABELS)} • ${pick.priceTier}`,
      subtitleEn: `${getSpotAreaLabel(pick, 'en', DISTRICT_LABELS)} • ${pick.priceTier}`,
      createdAt: Date.now(),
    });
  };

  const handleViewAllInGenre = () => {
    if (!winningGenre) return;
    onApplyGenreFilter(winningGenre);
    const el = document.getElementById('spots-grid');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleHistoryItemClick = (item: GachaHistoryItem) => {
    if (item.kind === 'spot' && item.spotId) {
      const found = allRestaurants.find((r) => r.id === item.spotId);
      if (found) {
        setActiveCapsuleGenre(found.genre);
        onSelectSpot(found);
        setStage('revealed');
      }
    } else if (item.kind === 'genre') {
      setWinningGenre(item.genreId);
      setActiveCapsuleGenre(item.genreId);
      onModeChange('genre');
      setStage('revealed');
    }
  };

  const showSpotTicket =
    selectedSpot !== null &&
    (mode === 'spot' || winningGenre === null || selectedSpot.genre === winningGenre);

  const selectedDistKm = selectedSpot ? distanceBySpotId[selectedSpot.id] : undefined;
  const selectedWalkEst =
    selectedDistKm !== undefined ? formatWalkEstimate(selectedDistKm, lang) : null;
  const activeGenreColor = GENRE_LABELS[activeCapsuleGenre].hexColor;
  const selectedPulsed = selectedSpot ? pulsedIds.has(selectedSpot.id) : false;

  const scopePills: {
    id: CravingScope;
    emoji: string;
    label: string;
    activeClass: string;
  }[] = [
    { id: 'all', emoji: '✨', label: t.scopeAll, activeClass: 'bg-[#1E1B18] text-[#FACC15]' },
    { id: 'meals_only', emoji: '🍱', label: t.scopeMealsOnly, activeClass: 'bg-[#FACC15] text-[#1E1B18]' },
    { id: 'dessert_only', emoji: '🍧', label: t.scopeDessertOnly, activeClass: 'bg-[#F472B6] text-white' },
    { id: 'drinks_only', emoji: '🧋', label: t.scopeDrinksOnly, activeClass: 'bg-[#8B5CF6] text-white' },
    { id: 'bar_only', emoji: '🍷', label: t.scopeBarOnly, activeClass: 'bg-[#E11D48] text-white' },
  ];

  return (
    <section className="cct-card-lg bg-[#FFFBEB] overflow-hidden">
      {/* Neon Diner Marquee Top Bar */}
      <div className="bg-[#EF4444] text-white border-b-[3px] border-[#1E1B18] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span
              className={`w-3 h-3 rounded-full bg-[#FACC15] border-2 border-[#1E1B18] ${
                isAnimating ? 'animate-bulb-blink' : ''
              }`}
            />
            <span
              className={`w-3 h-3 rounded-full bg-[#10B981] border-2 border-[#1E1B18] ${
                isAnimating ? 'animate-bulb-blink [animation-delay:110ms]' : ''
              }`}
            />
            <span
              className={`w-3 h-3 rounded-full bg-white border-2 border-[#1E1B18] ${
                isAnimating ? 'animate-bulb-blink [animation-delay:220ms]' : ''
              }`}
            />
          </div>
          <span className="font-black text-xs sm:text-sm tracking-wide flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-[#FACC15] shrink-0" />
            {t.marqueeTitle}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {activeScopeBadge && (
            <button
              type="button"
              onClick={() => handleScopeSelect('all')}
              className="cct-badge bg-[#FFF8E7] hover:bg-white text-[#1E1B18] text-xs font-black px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 cursor-pointer"
              title={t.scopeAll}
            >
              <span>{activeScopeBadge.emoji}</span>
              <span>{activeScopeBadge.label}</span>
              <X className="w-3 h-3 ml-0.5" />
            </button>
          )}
          {isLocationLocked && (
            <button
              type="button"
              onClick={handleUnlockLocation}
              className="cct-badge bg-[#10B981] hover:bg-[#059669] text-white text-xs font-black px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 cursor-pointer"
              title={t.unlockBtn}
            >
              <Lock className="w-3 h-3" />
              <span>
                {t.lockedPrefix}
                {lockedLocationLabel}
              </span>
              <X className="w-3 h-3 ml-0.5" />
            </button>
          )}
          <span className="cct-badge bg-[#FACC15] text-[#1E1B18] text-xs font-black px-2.5 py-0.5 rounded-full">
            {isScanningNearby ? t.scanningNearby : t.poolCount(activePoolCount)}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5 lg:p-6 space-y-5">
        {/* Top Controls Row: Dual Mode Switcher + Craving Scope & Location Lock Card */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 max-w-xl mx-auto">
            <button
              type="button"
              onClick={() => handleModeSwitch('genre')}
              className={`cct-btn px-3 sm:px-4 py-2.5 text-left flex items-center gap-2.5 ${
                mode === 'genre'
                  ? 'bg-[#FACC15] text-[#1E1B18]'
                  : 'bg-white text-[#57534E] hover:bg-[#FFF8E7]'
              }`}
            >
              <span className="w-9 h-9 rounded-xl bg-white border-2 border-[#1E1B18] flex items-center justify-center shrink-0">
                <PineappleBunIcon className="w-7 h-7" />
              </span>
              <div className="min-w-0">
                <p className="font-black text-sm sm:text-base leading-tight truncate">
                  {t.modeGenre}
                </p>
                <p className="text-[11px] font-bold opacity-80 truncate">{t.modeGenreSub}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleModeSwitch('spot')}
              className={`cct-btn px-3 sm:px-4 py-2.5 text-left flex items-center gap-2.5 ${
                mode === 'spot'
                  ? 'bg-[#10B981] text-white'
                  : 'bg-white text-[#57534E] hover:bg-[#FFF8E7]'
              }`}
            >
              <span className="w-9 h-9 rounded-xl bg-white border-2 border-[#1E1B18] flex items-center justify-center shrink-0">
                <MilkTeaIcon className="w-7 h-7" />
              </span>
              <div className="min-w-0">
                <p className="font-black text-sm sm:text-base leading-tight truncate">
                  {t.modeSpot}
                </p>
                <p className="text-[11px] font-bold opacity-90 truncate">{t.modeSpotSub}</p>
              </div>
            </button>
          </div>

          <div className="rounded-2xl bg-white border-[2.5px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] px-3.5 py-3 space-y-2.5">
            {/* Row 1: Craving Mode */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-black text-[#1E1B18] inline-flex items-center gap-1.5">
                <Wine className="w-3.5 h-3.5 text-[#EF4444]" />
                <span>{t.scopeLabel}</span>
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {scopePills.map((pill) => {
                  const isActive = filters.scope === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => handleScopeSelect(pill.id)}
                      className={`cct-pill px-3 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1 ${
                        isActive
                          ? pill.activeClass
                          : 'bg-[#FFF8E7] text-[#1E1B18] hover:bg-[#FEF3C7]'
                      }`}
                    >
                      <span>{pill.emoji}</span>
                      <span>{pill.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t-2 border-dashed border-[#E7DEC8]" />

            {/* Row 2: Location Lock Strip */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-black text-[#1E1B18] inline-flex items-center gap-1.5">
                  {isLocationLocked ? (
                    <Lock className="w-3.5 h-3.5 text-[#EF4444]" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5 text-[#10B981]" />
                  )}
                  <span>{t.lockLocationLabel}</span>
                </span>
                {isLocationLocked && (
                  <button
                    type="button"
                    onClick={handleUnlockLocation}
                    className="text-[11px] font-black text-[#EF4444] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Unlock className="w-3 h-3" />
                    <span>{t.unlockBtn}</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={handleUnlockLocation}
                  className={`cct-pill px-2.5 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1 ${
                    !isLocationLocked
                      ? 'bg-[#1E1B18] text-[#FACC15]'
                      : 'bg-[#FFF8E7] text-[#1E1B18] hover:bg-[#FEF3C7]'
                  }`}
                >
                  <Unlock className="w-3 h-3" />
                  <span>{t.unlockedAllHk}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleLockNearby(1)}
                  className={`cct-pill px-2.5 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1 ${
                    filters.maxDistanceKm === 1
                      ? 'bg-[#EF4444] text-white'
                      : 'bg-[#ECFDF5] text-[#065F46] hover:bg-[#D1FAE5]'
                  }`}
                >
                  <Navigation className="w-3 h-3" />
                  <span>{t.lockNearby1km}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleLockNearby(3)}
                  className={`cct-pill px-2.5 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1 ${
                    filters.maxDistanceKm === 3
                      ? 'bg-[#EF4444] text-white'
                      : 'bg-[#ECFDF5] text-[#065F46] hover:bg-[#D1FAE5]'
                  }`}
                >
                  <Navigation className="w-3 h-3" />
                  <span>{t.lockNearby3km}</span>
                </button>

                {ALL_DISTRICTS.map((d) => {
                  const locked = filters.district === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => handleLockDistrict(locked ? 'all' : d)}
                      className={`cct-pill px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                        locked
                          ? 'bg-[#10B981] text-white'
                          : 'bg-white text-[#1E1B18] hover:bg-[#ECFDF5]'
                      }`}
                    >
                      {locked && <Lock className="w-2.5 h-2.5" />}
                      <span>{DISTRICT_LABELS[d][lang]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Main 3-Column Hero: [1. Deluxe 扭蛋機 Cabinet | 2. Opening Stage & Ticket | 3. Live Active Pool / Track Record] */}
        <div className="grid lg:grid-cols-[1.08fr_1.02fr_0.9fr] gap-5 items-stretch">
          {/* COLUMN 1: Deluxe Packed Cha Chaan Teng 扭蛋機 Cabinet */}
          <div className="flex flex-col items-center justify-between gap-4">
            <div
              className={`w-full max-w-[390px] mx-auto select-none ${
                stage === 'cranking' ? 'animate-gacha-shake' : ''
              }`}
            >
              <div className="flex justify-center -mb-1.5 relative z-10">
                <div className="w-10 h-5 rounded-t-full bg-[#FACC15] border-[3px] border-b-0 border-[#1E1B18] flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-white border border-[#1E1B18]" />
                </div>
              </div>

              <div className="mx-3 bg-[#EF4444] border-[3.5px] border-b-0 border-[#1E1B18] rounded-t-[2.25rem] px-4 py-2.5 flex items-center justify-between shadow-[4px_0px_0px_#1E1B18]">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-3 h-3 rounded-full bg-[#FACC15] border-2 border-[#1E1B18] ${
                      isAnimating ? 'animate-bulb-blink' : ''
                    }`}
                  />
                  <span className="text-xs font-black text-white tracking-wider">
                    小屁孩豪華扭蛋機
                  </span>
                </div>
                <span className="bg-[#FACC15] text-[#1E1B18] border-2 border-[#1E1B18] rounded-full px-2.5 py-0.5 text-[10px] font-black shadow-[1.5px_1.5px_0px_#1E1B18]">
                  {t.gachaFreeCoin}
                </span>
              </div>

              <div className="gacha-dome-glass rounded-[1.85rem] h-60 sm:h-64 relative overflow-hidden">
                {PACKED_DOME_CAPSULES.map((cap) => (
                  <div
                    key={cap.id}
                    style={{
                      left: cap.left,
                      top: cap.top,
                      zIndex: cap.zIndex,
                      animationDelay: `${cap.delayMs}ms`,
                    }}
                    className={`absolute ${
                      stage === 'cranking' ? cap.vortexClass : 'animate-capsule-float'
                    }`}
                  >
                    <div style={{ transform: `rotate(${cap.rotate}deg)` }}>
                      <TwoToneCapsule
                        genre={cap.genre}
                        shellColor={cap.shellColor}
                        size={cap.size}
                      />
                    </div>
                  </div>
                ))}

                {stage === 'cranking' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
                  >
                    <span className="absolute top-6 left-8 text-2xl text-[#FACC15] drop-shadow-[0_2px_0_#1E1B18] animate-sparkle-twinkle">
                      ✦
                    </span>
                    <span className="absolute top-12 right-8 text-xl text-[#EF4444] drop-shadow-[0_2px_0_#1E1B18] animate-sparkle-twinkle [animation-delay:140ms]">
                      ★
                    </span>
                    <span className="absolute bottom-8 left-1/2 text-2xl text-white drop-shadow-[0_2px_0_#1E1B18] animate-sparkle-twinkle [animation-delay:260ms]">
                      ✦
                    </span>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-4 z-30 w-24 h-7 rounded-full bg-white/65 -rotate-12 blur-[0.5px]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-12 left-3 z-30 w-4 h-16 rounded-full bg-white/50 -rotate-6"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-5 z-30 w-20 h-3.5 rounded-full bg-white/45 rotate-12"
                />
              </div>

              <div className="mx-2 h-3.5 cct-tile-strip border-x-[3.5px] border-[#1E1B18]" />

              <div className="mx-1 bg-[#EF4444] border-[3.5px] border-t-0 border-[#1E1B18] rounded-b-[1.85rem] shadow-[5px_5px_0px_#1E1B18] p-3.5 sm:p-4 relative grid grid-cols-[0.78fr_1.18fr_1fr] gap-2.5 items-center">
                <span className="absolute top-2 left-2.5 w-2 h-2 rounded-full bg-[#FDE047] border border-[#1E1B18]" />
                <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#FDE047] border border-[#1E1B18]" />

                <div className="bg-[#FFFBEB] border-[2.5px] border-[#1E1B18] rounded-xl p-2 flex flex-col items-center justify-center gap-1 shadow-[2px_2px_0px_#1E1B18]">
                  <span className="text-[10px] font-black text-[#1E1B18] leading-none">
                    {t.gachaCoinSlot}
                  </span>
                  <div className="w-6 h-10 rounded-md bg-[#E7DEC8] border-2 border-[#1E1B18] flex items-center justify-center">
                    <div className="w-1.5 h-6 rounded-full bg-[#1E1B18]" />
                  </div>
                  <span className="text-[9px] font-black text-[#EF4444]">$0 HKD</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-1 relative">
                  {stage === 'cranking' && (
                    <span
                      key={`wave-${rollNonce}`}
                      className="pointer-events-none absolute w-20 h-20 rounded-full border-4 border-[#FACC15] animate-crank-shockwave"
                    />
                  )}
                  <button
                    type="button"
                    onClick={handleTurnCrank}
                    disabled={isAnimating || activePoolCount === 0}
                    aria-label={mode === 'genre' ? t.spinGenreBtn : t.spinSpotBtn}
                    className="group relative w-20 h-20 sm:w-[86px] sm:h-[86px] rounded-full bg-[#FACC15] hover:bg-[#FDE047] disabled:opacity-75 border-[3.5px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                  >
                    <span className="absolute inset-1.5 rounded-full border-2 border-dashed border-[#B45309]/80" />
                    <div
                      style={{
                        transform: `rotate(${crankRotation}deg)`,
                        transition: 'transform 680ms cubic-bezier(0.34, 1.35, 0.64, 1)',
                      }}
                      className="w-15 h-5.5 rounded-full bg-[#FFFBEB] border-[3px] border-[#1E1B18] shadow-[1.5px_1.5px_0px_#1E1B18] flex items-center justify-center relative"
                    >
                      <span className="w-4.5 h-4.5 rounded-full bg-[#EF4444] border-2 border-[#1E1B18]" />
                    </div>
                  </button>
                  <span className="text-[10px] font-black text-[#FEF08A] tracking-wide uppercase">
                    ↻ {t.gachaCrankHint}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`${
                      stage === 'dropping' || stage === 'cracking'
                        ? 'gacha-chute-glow'
                        : 'gacha-chute'
                    } w-full h-20 rounded-xl relative overflow-hidden flex items-center justify-center transition-all`}
                  >
                    <div
                      className={`absolute top-0 inset-x-0 h-5 bg-[#44403C] border-b-2 border-[#1E1B18] transition-transform origin-top duration-200 z-20 ${
                        stage === 'dropping' ? '-rotate-[55deg]' : 'rotate-0'
                      }`}
                    />
                    {stage === 'dropping' || stage === 'cracking' || stage === 'revealed' ? (
                      <div key={`chute-${rollNonce}`} className="animate-capsule-squash-drop pt-2">
                        <TwoToneCapsule
                          genre={activeCapsuleGenre}
                          shellColor={activeGenreColor}
                          size="sm"
                        />
                      </div>
                    ) : (
                      <span className="text-[10px] font-black text-[#A8A29E] pt-3">出蛋口</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Big Chunky Action CTA / Scanning / Needs Location / Exhausted Refill / Zero-Filter Guardrail */}
            <div className="w-full max-w-[390px] mx-auto">
              {isScanningNearby && activePoolCount === 0 ? (
                <div className="rounded-xl bg-[#ECFDF5] border-[3px] border-[#1E1B18] shadow-[4px_4px_0px_#1E1B18] p-3.5 text-center flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 text-[#10B981] animate-spin shrink-0" />
                  <p className="font-black text-sm text-[#065F46]">{t.scanningNearby}</p>
                </div>
              ) : needsLocationForDistance ? (
                <div className="rounded-xl bg-[#ECFDF5] border-[3px] border-[#1E1B18] shadow-[4px_4px_0px_#1E1B18] p-3.5 text-center space-y-2.5">
                  <p className="font-black text-sm text-[#1E1B18]">📍 {t.needLocationTitle}</p>
                  <p className="text-xs font-semibold text-[#065F46]">{t.needLocationSub}</p>
                  <button
                    type="button"
                    onClick={onRequestLocation}
                    className="cct-btn w-full bg-[#10B981] hover:bg-[#059669] text-white font-black text-sm px-4 py-2.5 inline-flex items-center justify-center gap-1.5"
                  >
                    <Crosshair className="w-4 h-4 shrink-0" />
                    <span>{t.enableGpsNowBtn}</span>
                  </button>
                  <div className="pt-1 space-y-1.5">
                    <p className="text-[11px] font-black text-[#57534E]">{t.quickMtrPickLabel}</p>
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                      {HK_HUB_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            onSelectPresetLocation({
                              lat: preset.lat,
                              lng: preset.lng,
                              labelZh: preset.labelZh,
                              labelEn: preset.labelEn,
                            })
                          }
                          className="cct-pill bg-white hover:bg-[#FEF3C7] text-[#1E1B18] px-2 py-0.5 rounded-full text-[11px] font-bold"
                        >
                          📍 {lang === 'zh' ? preset.labelZh : preset.labelEn}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : isExhaustedByHistory ? (
                <div className="rounded-xl bg-[#FEF3C7] border-[3px] border-[#1E1B18] shadow-[4px_4px_0px_#1E1B18] p-3.5 text-center space-y-2">
                  <p className="font-black text-sm text-[#1E1B18]">🎉 {t.allExhaustedTitle}</p>
                  <p className="text-xs font-semibold text-[#57534E]">{t.allExhaustedSub}</p>
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="cct-btn bg-[#EF4444] hover:bg-[#DC2626] text-white font-black text-sm px-4 py-2 inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t.clearAndRefillBtn}</span>
                  </button>
                </div>
              ) : activePoolCount === 0 ? (
                <div className="rounded-xl bg-white border-[3px] border-[#1E1B18] shadow-[4px_4px_0px_#1E1B18] p-3.5 text-center space-y-2">
                  <p className="font-black text-sm text-[#1E1B18]">{t.zeroPoolTitle}</p>
                  <p className="text-xs font-semibold text-[#57534E]">{t.zeroPoolSub}</p>
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {filters.maxDistanceKm === 1 && within3kmCount > 0 && (
                      <button
                        type="button"
                        onClick={() => handleLockNearby(3)}
                        className="cct-btn bg-[#10B981] hover:bg-[#059669] text-white font-black text-xs sm:text-sm px-3.5 py-2 inline-flex items-center gap-1.5"
                      >
                        <Navigation className="w-4 h-4" />
                        <span>{t.expandTo3kmBtn(within3kmCount)}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onResetFilters}
                      className="cct-btn bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1B18] font-black text-xs sm:text-sm px-4 py-2 inline-flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-4 h-4" />
                      {t.resetFiltersBtn}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleTurnCrank}
                  disabled={isAnimating}
                  className="cct-btn w-full bg-[#EF4444] hover:bg-[#DC2626] disabled:opacity-80 text-white font-black text-base sm:text-lg py-3.5 px-5 flex items-center justify-center gap-2"
                >
                  <Sparkles
                    className={`w-5 h-5 text-[#FACC15] ${isAnimating ? 'animate-spin' : ''}`}
                  />
                  <span>
                    {isAnimating
                      ? t.spinningBtn
                      : (mode === 'genre' && winningGenre) || (mode === 'spot' && selectedSpot)
                        ? t.rerollBtn
                        : mode === 'genre'
                          ? t.spinGenreBtn
                          : t.spinSpotBtn}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* COLUMN 2: Fancy Capsule Burst Stage & Winner Order Ticket */}
          <div className="cct-card bg-white p-4 sm:p-5 flex flex-col justify-between">
            {isAnimating ? (
              <div className="flex-1 py-8 flex flex-col items-center justify-center text-center gap-4 overflow-hidden">
                {stage === 'cranking' && (
                  <>
                    <div className="relative w-28 h-28 flex items-center justify-center">
                      <span className="absolute inset-0 rounded-full border-4 border-dashed border-[#FACC15] animate-sunburst-spin" />
                      <div className="animate-vortex-1">
                        <TwoToneCapsule genre="cha_chaan_teng" shellColor="#EF4444" size="xl" />
                      </div>
                    </div>
                    <p className="font-black text-base text-[#1E1B18] max-w-xs">
                      {t.stageCranking}
                    </p>
                  </>
                )}

                {stage === 'dropping' && (
                  <>
                    <div key={`drop-${rollNonce}`} className="animate-capsule-squash-drop">
                      <div className="w-26 h-26 rounded-full border-[3.5px] border-[#1E1B18] shadow-[5px_5px_0px_#1E1B18] overflow-hidden flex flex-col bg-white relative">
                        <div className="h-1/2 bg-gradient-to-b from-white to-[#FFFBEB] flex items-end justify-center relative">
                          <span className="text-3xl font-black text-[#1E1B18] translate-y-1">?</span>
                          <span className="absolute top-2 left-4 w-6 h-2.5 rounded-full bg-white -rotate-20" />
                        </div>
                        <div className="h-[3.5px] bg-[#1E1B18] flex items-center justify-center">
                          <span className="w-4 h-4 rounded-full bg-[#FACC15] border-2 border-[#1E1B18]" />
                        </div>
                        <div className="flex-1" style={{ backgroundColor: activeGenreColor }} />
                      </div>
                    </div>
                    <p className="font-black text-base text-[#EF4444] max-w-xs">
                      {t.stageDropping}
                    </p>
                  </>
                )}

                {stage === 'cracking' && (
                  <>
                    <div className="relative w-40 h-40 flex items-center justify-center">
                      <div
                        aria-hidden="true"
                        className="absolute inset-2 rounded-full border-[5px] border-dashed border-[#FACC15] bg-[#FEF3C7]/70 animate-sunburst-spin"
                      />
                      {CONFETTI_SPECS.map((c, idx) => (
                        <span
                          key={idx}
                          style={
                            {
                              backgroundColor: c.color,
                              width: `${c.size}px`,
                              height: `${c.size}px`,
                              animationDelay: c.delay,
                              '--tx': c.tx,
                              '--ty': c.ty,
                            } as CSSProperties
                          }
                          className="absolute rounded-sm border-2 border-[#1E1B18] animate-confetti-burst z-30"
                        />
                      ))}
                      <div className="absolute top-5 w-24 h-12 rounded-t-full bg-white border-[3.5px] border-[#1E1B18] animate-capsule-top-pop z-10" />
                      <div
                        className={`w-22 h-22 rounded-2xl border-[3.5px] border-[#1E1B18] shadow-[4px_4px_0px_#1E1B18] flex items-center justify-center animate-starburst z-20 ${GENRE_LABELS[activeCapsuleGenre].bgClass}`}
                      >
                        <GenreFoodIcon genre={activeCapsuleGenre} className="w-16 h-16" />
                      </div>
                      <div
                        className="absolute bottom-5 w-24 h-12 rounded-b-full border-[3.5px] border-[#1E1B18] animate-capsule-bottom-pop z-10"
                        style={{ backgroundColor: activeGenreColor }}
                      />
                    </div>
                    <p className="font-black text-base text-[#10B981] max-w-xs">
                      {t.stageCracking}
                    </p>
                  </>
                )}
              </div>
            ) : mode === 'genre' && winningGenre && !showSpotTicket ? (
              <div key={`genre-${winningGenre}-${rollNonce}`} className="space-y-3.5 animate-pop-bounce">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="cct-badge bg-[#FACC15] text-[#1E1B18] text-xs font-black px-2.5 py-0.5 rounded-full">
                    ★ {t.genreJackpotLabel}
                  </span>
                  <span className="text-xs font-black text-[#57534E]">
                    {winningGenreAvailableSpots.length} {lang === 'zh' ? '間未抽' : 'un-rolled'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className={`w-16 h-16 rounded-2xl border-[3px] border-[#1E1B18] flex items-center justify-center shrink-0 ${GENRE_LABELS[winningGenre].bgClass}`}
                  >
                    <GenreFoodIcon genre={winningGenre} className="w-12 h-12" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-[#1E1B18] leading-tight">
                      {GENRE_LABELS[winningGenre].zh}
                    </h3>
                    <p className="text-sm font-bold text-[#57534E]">
                      {GENRE_LABELS[winningGenre].en}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {winningGenreAvailableSpots.slice(0, 3).map((spot) => {
                    const spotDist = distanceBySpotId[spot.id];
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => onSelectSpot(spot)}
                        className="w-full text-left rounded-xl bg-[#FFF8E7] hover:bg-[#FEF3C7] border-2 border-[#1E1B18] px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="font-black text-sm text-[#1E1B18] truncate">
                            {spot.nameZh}{' '}
                            <span className="font-bold text-xs text-[#57534E]">{spot.nameEn}</span>
                          </p>
                          <p className="text-xs font-semibold text-[#57534E] truncate">
                            {getSpotAreaLabel(spot, lang, DISTRICT_LABELS)} • {spot.priceTier}
                            {spotDist !== undefined ? ` • 📍 ${formatDistance(spotDist, lang)}` : ''}
                          </p>
                        </div>
                        <span className="text-xs font-black text-[#EF4444] shrink-0">→</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handlePickOneFromWinningGenre}
                    disabled={winningGenreAvailableSpots.length === 0}
                    className="cct-btn bg-[#10B981] hover:bg-[#059669] disabled:opacity-60 text-white font-black text-xs sm:text-sm py-2.5 px-3 flex items-center justify-center gap-1.5"
                  >
                    <Target className="w-4 h-4 shrink-0" />
                    <span>{t.pickOneFromGenreBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleViewAllInGenre}
                    className="cct-btn bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1B18] font-black text-xs sm:text-sm py-2.5 px-3 flex items-center justify-center gap-1.5"
                  >
                    <Filter className="w-4 h-4 shrink-0" />
                    <span>{t.filterAllInGenreBtn(winningGenreAvailableSpots.length)}</span>
                  </button>
                </div>
              </div>
            ) : selectedSpot ? (
              <div key={`spot-${selectedSpot.id}-${rollNonce}`} className="space-y-3 animate-pop-bounce">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="cct-badge bg-[#FACC15] text-[#1E1B18] text-xs font-black px-2.5 py-0.5 rounded-full">
                    ★ {t.winnerTicketLabel}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {selectedDistKm !== undefined && (
                      <span className="text-xs font-black px-2.5 py-0.5 rounded-full border-2 border-[#1E1B18] bg-[#1E1B18] text-[#FACC15] inline-flex items-center gap-1">
                        <Navigation className="w-3 h-3" />
                        {formatDistance(selectedDistKm, lang)}
                        {selectedWalkEst ? ` • ${selectedWalkEst}` : ''}
                      </span>
                    )}
                    <span className="text-xs font-black px-2.5 py-0.5 rounded-full border-2 border-[#1E1B18] bg-[#FFF8E7]">
                      HK{selectedSpot.priceTier}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div
                    className={`w-16 h-16 rounded-2xl border-[3px] border-[#1E1B18] shrink-0 flex items-center justify-center ${GENRE_LABELS[selectedSpot.genre].bgClass}`}
                  >
                    <GenreFoodIcon genre={selectedSpot.genre} className="w-12 h-12" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xl font-black leading-snug text-[#1E1B18]">
                      {selectedSpot.nameZh}
                    </h3>
                    <p className="text-sm font-bold text-[#57534E]">{selectedSpot.nameEn}</p>
                    <div className="mt-1.5 flex items-center gap-1.5 flex-wrap text-xs font-bold">
                      <span className="inline-flex items-center gap-1 bg-[#ECFDF5] border-2 border-[#1E1B18] rounded-md px-2 py-0.5">
                        <MapPin className="w-3.5 h-3.5 text-[#10B981]" />
                        {getSpotAreaLabel(selectedSpot, lang, DISTRICT_LABELS)}
                      </span>
                      <span
                        className={`inline-flex items-center border-2 border-[#1E1B18] rounded-md px-2 py-0.5 ${GENRE_LABELS[selectedSpot.genre].bgClass}`}
                      >
                        {GENRE_LABELS[selectedSpot.genre][lang]}
                      </span>
                      {selectedSpot.isLiveNearby && (
                        <span className="inline-flex items-center gap-1 bg-[#DBEAFE] text-[#1D4ED8] border-2 border-[#1E1B18] rounded-md px-2 py-0.5">
                          <Radio className="w-3 h-3" />
                          {t.liveNearbyTag}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#FFF8E7] border-2 border-[#1E1B18] p-3">
                  <p className="text-[11px] font-black uppercase tracking-wide text-[#78716C] flex items-center gap-1">
                    <Utensils className="w-3.5 h-3.5" />
                    {t.signatureLabel}
                  </p>
                  <p className="font-black text-sm text-[#1E1B18] mt-0.5">
                    {selectedSpot.signatureDishZh}
                  </p>
                  <p className="text-xs font-semibold text-[#57534E]">
                    {selectedSpot.signatureDishEn}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {selectedSpot.isRisingStar && (
                      <span className="cct-badge bg-[#EF4444] text-white text-xs font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-[#FACC15]" />
                        {lang === 'zh'
                          ? selectedSpot.risingBadgeZh ?? t.risingStarBadge
                          : selectedSpot.risingBadgeEn ?? t.risingStarBadge}
                      </span>
                    )}
                    {selectedSpot.hasOpenRiceBooking && (
                      <span className="cct-badge bg-[#10B981] text-white text-xs font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                        <CalendarCheck className="w-3.5 h-3.5" />
                        {t.bookingBadge}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onPulseSpot(selectedSpot)}
                    disabled={selectedPulsed}
                    className={`cct-pill px-3 py-1 rounded-full text-xs font-black inline-flex items-center gap-1.5 ${
                      selectedPulsed
                        ? 'bg-[#FEF3C7] text-[#B45309] cursor-default'
                        : 'bg-white hover:bg-[#FEF2F2] text-[#EF4444]'
                    }`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${selectedPulsed ? 'fill-[#F59E0B]' : ''}`} />
                    <span>{selectedPulsed ? t.pulsedBtn : t.pulseBtn}</span>
                    <span className="bg-[#1E1B18] text-[#FACC15] rounded-full px-1.5 py-0.2 text-[10px]">
                      {(selectedSpot.pulseCount30d ?? 0) + (selectedSpot.baselineGrowthScore ?? 15)}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                  <a
                    href={getGoogleMapsUrl(selectedSpot, userLocation)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cct-btn bg-[#10B981] hover:bg-[#059669] text-white font-black text-xs py-2.5 px-3 flex items-center justify-center gap-1.5"
                  >
                    <Navigation className="w-4 h-4 shrink-0" />
                    <span>{t.googleMapsBtn}</span>
                  </a>
                  <a
                    href={getOpenRiceUrl(selectedSpot, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cct-btn bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1B18] font-black text-xs py-2.5 px-3 flex items-center justify-center gap-1.5"
                  >
                    <span>
                      {selectedSpot.hasOpenRiceBooking ? t.openRiceBookBtn : t.openRiceBtn}
                    </span>
                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="py-8 flex-1 flex flex-col items-center justify-center text-center gap-3.5">
                <div className="animate-capsule-float">
                  <TwoToneCapsule genre="cha_chaan_teng" shellColor="#EF4444" size="xl" />
                </div>
                <p className="font-bold text-sm sm:text-base text-[#44403C] max-w-xs">
                  {isScanningNearby ? t.scanningNearby : t.gachaIdlePrompt}
                </p>
              </div>
            )}
          </div>

          {/* COLUMN 3: 2-Tab Side Clipboard — Live Active Pool (Synced with Filters) & No-Repeat Track Record */}
          <aside className="cct-card bg-[#FFF8E7] flex flex-col overflow-hidden">
            {/* 2-Tab Switcher Header */}
            <div className="bg-[#1E1B18] p-2 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setSideTab('pool')}
                className={`rounded-xl px-2.5 py-2 text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  sideTab === 'pool'
                    ? 'bg-[#FACC15] text-[#1E1B18]'
                    : 'bg-[#292524] text-[#D6D3D1] hover:text-white'
                }`}
              >
                <ListChecks className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.poolTabTitle(activePoolCount)}</span>
              </button>

              <button
                type="button"
                onClick={() => setSideTab('history')}
                className={`rounded-xl px-2.5 py-2 text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  sideTab === 'history'
                    ? 'bg-[#EF4444] text-white'
                    : 'bg-[#292524] text-[#D6D3D1] hover:text-white'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.historyTabTitle(history.length)}</span>
              </button>
            </div>

            {sideTab === 'pool' ? (
              <>
                <div className="px-3.5 py-1.5 bg-[#ECFDF5] border-b-2 border-[#1E1B18] flex items-center justify-between gap-2 text-[11px] font-black text-[#065F46]">
                  <span className="truncate">{t.poolSub}</span>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSideTab('history')}
                      className="text-[#EF4444] hover:underline shrink-0 cursor-pointer"
                    >
                      {t.historyCountBadge(history.length)}
                    </button>
                  )}
                </div>

                <div className="flex-1 p-3 overflow-y-auto max-h-[380px] space-y-2">
                  {isScanningNearby && activePoolCount === 0 ? (
                    <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center gap-2 text-[#065F46]">
                      <Loader2 className="w-7 h-7 animate-spin text-[#10B981]" />
                      <p className="text-xs font-black">{t.scanningNearby}</p>
                    </div>
                  ) : needsLocationForDistance ? (
                    <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center px-3 gap-2.5 text-[#065F46]">
                      <Crosshair className="w-8 h-8 text-[#10B981]" />
                      <p className="text-xs font-black text-[#1E1B18]">{t.needLocationTitle}</p>
                      <button
                        type="button"
                        onClick={onRequestLocation}
                        className="cct-pill bg-[#10B981] hover:bg-[#059669] text-white px-3 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1"
                      >
                        <Crosshair className="w-3.5 h-3.5" />
                        <span>{t.enableGpsNowBtn}</span>
                      </button>
                    </div>
                  ) : mode === 'genre' ? (
                    eligibleGenres.length === 0 ? (
                      <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center px-3 gap-2 text-[#78716C]">
                        <ListChecks className="w-9 h-9 opacity-40" />
                        <p className="text-xs font-bold">{t.poolEmpty}</p>
                      </div>
                    ) : (
                      eligibleGenres.map((g) => {
                        const countInGenre = genreModeAvailableSpots.filter((s) => s.genre === g).length;
                        return (
                          <div
                            key={g}
                            className="rounded-xl border-2 border-[#1E1B18] bg-white px-2.5 py-2 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div
                                className={`w-8 h-8 rounded-lg border-2 border-[#1E1B18] flex items-center justify-center shrink-0 ${GENRE_LABELS[g].bgClass}`}
                              >
                                <GenreFoodIcon genre={g} className="w-6 h-6" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-black text-xs text-[#1E1B18] truncate">
                                  {GENRE_LABELS[g].zh}
                                </p>
                                <p className="text-[10px] font-semibold text-[#57534E] truncate">
                                  {GENRE_LABELS[g].en}
                                </p>
                              </div>
                            </div>
                            <span className="text-[10px] font-black bg-[#FFF8E7] border border-[#1E1B18] rounded-md px-1.5 py-0.5 shrink-0">
                              {countInGenre} {lang === 'zh' ? '間' : 'spots'}
                            </span>
                          </div>
                        );
                      })
                    )
                  ) : availableSpotPool.length === 0 ? (
                    <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center px-3 gap-2 text-[#78716C]">
                      <ListChecks className="w-9 h-9 opacity-40" />
                      <p className="text-xs font-bold">{t.poolEmpty}</p>
                    </div>
                  ) : (
                    availableSpotPool.slice(0, 60).map((spot) => {
                      const distKm = distanceBySpotId[spot.id];
                      const isCurrent = selectedSpot?.id === spot.id;
                      return (
                        <button
                          key={spot.id}
                          type="button"
                          onClick={() => onSelectSpot(spot)}
                          className={`w-full text-left rounded-xl border-2 border-[#1E1B18] px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                            isCurrent
                              ? 'bg-[#FEF3C7] ring-2 ring-[#EF4444]'
                              : 'bg-white hover:bg-[#FFFBEB]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-lg border-2 border-[#1E1B18] flex items-center justify-center shrink-0 ${GENRE_LABELS[spot.genre].bgClass}`}
                            >
                              <GenreFoodIcon genre={spot.genre} className="w-6 h-6" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-black text-xs text-[#1E1B18] truncate">
                                {spot.nameZh}
                              </p>
                              <p className="text-[10px] font-semibold text-[#57534E] truncate">
                                {getSpotAreaLabel(spot, lang, DISTRICT_LABELS)} • {spot.priceTier}
                              </p>
                            </div>
                          </div>
                          {distKm !== undefined ? (
                            <span className="text-[10px] font-black bg-[#1E1B18] text-[#FACC15] rounded-md px-1.5 py-0.5 shrink-0">
                              {formatDistance(distKm, lang)}
                            </span>
                          ) : (
                            <span className="text-[10px] font-black text-[#10B981] shrink-0">
                              {GENRE_LABELS[spot.genre].shortEmoji}
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="px-3.5 py-1.5 bg-[#FEF3C7] border-b-2 border-[#1E1B18] flex items-center justify-between gap-2 text-[11px] font-black text-[#92400E]">
                  <span className="truncate">{t.historySub}</span>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearHistory}
                      className="cct-pill bg-[#EF4444] hover:bg-[#DC2626] text-white border-[#1E1B18] text-[10px] font-black px-2 py-0.5 rounded-md inline-flex items-center gap-1 shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{t.clearHistoryBtn}</span>
                    </button>
                  )}
                </div>

                <div className="flex-1 p-3 overflow-y-auto max-h-[380px] space-y-2">
                  {history.length === 0 ? (
                    <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center px-3 gap-2.5 text-[#78716C]">
                      <ClipboardList className="w-10 h-10 opacity-40" />
                      <p className="text-xs font-bold leading-relaxed">{t.historyEmpty}</p>
                    </div>
                  ) : (
                    history.map((item, idx) => {
                      const numberLabel = history.length - idx;
                      const isCurrent = item.kind === 'spot' && selectedSpot?.id === item.spotId;
                      return (
                        <div
                          key={item.key}
                          onClick={() => handleHistoryItemClick(item)}
                          className={`rounded-xl border-2 border-[#1E1B18] px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                            isCurrent
                              ? 'bg-[#FEF3C7] ring-2 ring-[#EF4444]'
                              : 'bg-white hover:bg-[#FFFBEB]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[10px] font-black bg-[#1E1B18] text-[#FACC15] rounded-md px-1.5 py-0.5 shrink-0">
                              #{numberLabel}
                            </span>
                            <div
                              className={`w-8 h-8 rounded-lg border-2 border-[#1E1B18] flex items-center justify-center shrink-0 ${GENRE_LABELS[item.genreId].bgClass}`}
                            >
                              <GenreFoodIcon genre={item.genreId} className="w-6 h-6" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1">
                                <p className="font-black text-xs text-[#1E1B18] truncate">
                                  {item.titleZh}
                                </p>
                                <span
                                  className={`text-[9px] font-black px-1 rounded border border-[#1E1B18] shrink-0 ${
                                    item.kind === 'genre'
                                      ? 'bg-[#FACC15] text-[#1E1B18]'
                                      : 'bg-[#ECFDF5] text-[#065F46]'
                                  }`}
                                >
                                  {item.kind === 'genre' ? t.historyGenreTag : t.historySpotTag}
                                </span>
                              </div>
                              <p className="text-[10px] font-semibold text-[#57534E] truncate">
                                {lang === 'zh' ? item.subtitleZh : item.subtitleEn}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveHistory(item.key);
                            }}
                            className="w-6 h-6 rounded-md hover:bg-[#FEF2F2] text-[#78716C] hover:text-[#EF4444] flex items-center justify-center shrink-0 cursor-pointer"
                            aria-label="Remove item from track record"
                            title={lang === 'zh' ? '放返入扭蛋機' : 'Return to pool'}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
