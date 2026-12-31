import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarCheck,
  ExternalLink,
  Filter,
  Flame,
  MapPin,
  Navigation,
  RotateCcw,
  Sparkles,
  Target,
  ThumbsUp,
  Utensils,
} from 'lucide-react';
import { ALL_GENRES, DISTRICT_LABELS, GENRE_LABELS, UI_COPY } from '../data/i18n';
import type {
  FilterState,
  GenreId,
  Language,
  RandomiserMode,
  Restaurant,
  UserLocation,
} from '../types/food';
import { formatDistance, formatWalkEstimate } from '../utils/geo';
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
  selectedSpot: Restaurant | null;
  pulsedIds: Set<string>;
  onSelectSpot: (spot: Restaurant) => void;
  onPulseSpot: (spot: Restaurant) => void;
  onApplyGenreFilter: (genre: GenreId) => void;
  onResetFilters: () => void;
}

type GachaStage = 'idle' | 'cranking' | 'dropping' | 'cracking' | 'revealed';

interface DomeCapsule {
  id: number;
  genre: GenreId;
  shellColor: string;
  left: string;
  top: string;
  rotate: number;
  tumbleClass: string;
  delayMs: number;
}

const DOME_CAPSULES: DomeCapsule[] = [
  { id: 1, genre: 'cha_chaan_teng', shellColor: '#EF4444', left: '8%', top: '56%', rotate: -14, tumbleClass: 'animate-capsule-tumble-a', delayMs: 0 },
  { id: 2, genre: 'dim_sum', shellColor: '#FACC15', left: '24%', top: '62%', rotate: 12, tumbleClass: 'animate-capsule-tumble-b', delayMs: 60 },
  { id: 3, genre: 'siu_mei', shellColor: '#10B981', left: '42%', top: '60%', rotate: -8, tumbleClass: 'animate-capsule-tumble-c', delayMs: 110 },
  { id: 4, genre: 'noodles', shellColor: '#60A5FA', left: '60%', top: '63%', rotate: 16, tumbleClass: 'animate-capsule-tumble-a', delayMs: 40 },
  { id: 5, genre: 'hotpot', shellColor: '#F472B6', left: '77%', top: '56%', rotate: -12, tumbleClass: 'animate-capsule-tumble-b', delayMs: 90 },
  { id: 6, genre: 'japanese', shellColor: '#A78BFA', left: '15%', top: '34%', rotate: 18, tumbleClass: 'animate-capsule-tumble-c', delayMs: 70 },
  { id: 7, genre: 'thai', shellColor: '#FB923C', left: '34%', top: '36%', rotate: -15, tumbleClass: 'animate-capsule-tumble-a', delayMs: 130 },
  { id: 8, genre: 'taiwanese', shellColor: '#34D399', left: '53%', top: '35%', rotate: 9, tumbleClass: 'animate-capsule-tumble-b', delayMs: 25 },
  { id: 9, genre: 'cafe_western', shellColor: '#FACC15', left: '71%', top: '34%', rotate: -18, tumbleClass: 'animate-capsule-tumble-c', delayMs: 85 },
  { id: 10, genre: 'dessert', shellColor: '#EF4444', left: '26%', top: '14%', rotate: -6, tumbleClass: 'animate-capsule-tumble-b', delayMs: 50 },
  { id: 11, genre: 'cha_chaan_teng', shellColor: '#38BDF8', left: '47%', top: '12%', rotate: 14, tumbleClass: 'animate-capsule-tumble-a', delayMs: 105 },
  { id: 12, genre: 'dim_sum', shellColor: '#F472B6', left: '65%', top: '15%', rotate: -10, tumbleClass: 'animate-capsule-tumble-c', delayMs: 15 },
];

function TwoToneCapsule({
  genre,
  shellColor,
  size = 'sm',
}: {
  genre: GenreId;
  shellColor: string;
  size?: 'sm' | 'md';
}) {
  const dim = size === 'md' ? 'w-14 h-14' : 'w-11 h-11 sm:w-12 sm:h-12';
  const iconDim = size === 'md' ? 'w-7 h-7' : 'w-5 h-5 sm:w-6 sm:h-6';

  return (
    <div
      className={`${dim} rounded-full border-[2.5px] border-[#1E1B18] shadow-[2px_2px_0px_#1E1B18] overflow-hidden relative flex flex-col select-none`}
    >
      {/* Translucent top dome showing mini HK food icon */}
      <div className="h-1/2 w-full bg-white/95 flex items-end justify-center relative overflow-hidden">
        <div className="translate-y-1.5">
          <GenreFoodIcon genre={genre} className={iconDim} />
        </div>
        <span className="absolute top-1 left-2 w-2.5 h-1.5 rounded-full bg-white opacity-90 -rotate-25" />
      </div>
      {/* Center capsule seam */}
      <div className="h-[2.5px] w-full bg-[#1E1B18] shrink-0" />
      {/* Glossy pop-art colored lower shell */}
      <div className="flex-1 w-full relative" style={{ backgroundColor: shellColor }}>
        <span className="absolute bottom-1 right-2 w-2 h-1 rounded-full bg-white/45" />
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
  selectedSpot,
  pulsedIds,
  onSelectSpot,
  onPulseSpot,
  onApplyGenreFilter,
  onResetFilters,
}: GachaponMachineProps) {
  const t = UI_COPY[lang];

  const genreModeRestaurants = useMemo(() => {
    return allRestaurants.filter((spot) => {
      if (filters.district !== 'all' && spot.district !== filters.district) return false;
      if (filters.priceTier !== 'all' && spot.priceTier !== filters.priceTier) return false;
      if (filters.bookingOnly && !spot.hasOpenRiceBooking) return false;
      if (filters.risingOnly && !spot.isRisingStar) return false;
      if (userLocation && filters.maxDistanceKm !== 'all') {
        const dist = distanceBySpotId[spot.id];
        if (dist !== undefined && dist > filters.maxDistanceKm) return false;
      }
      return true;
    });
  }, [
    allRestaurants,
    filters.district,
    filters.priceTier,
    filters.bookingOnly,
    filters.risingOnly,
    filters.maxDistanceKm,
    userLocation,
    distanceBySpotId,
  ]);

  const eligibleGenres = useMemo(() => {
    const set = new Set<GenreId>();
    for (const spot of genreModeRestaurants) {
      set.add(spot.genre);
    }
    return ALL_GENRES.filter((g) => set.has(g));
  }, [genreModeRestaurants]);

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

  const isAnimating = stage === 'cranking' || stage === 'dropping' || stage === 'cracking';

  const handleModeSwitch = (nextMode: RandomiserMode) => {
    if (nextMode === mode) return;
    clearAllTimers();
    setStage('idle');
    onModeChange(nextMode);
  };

  const activePoolCount = mode === 'genre' ? genreModeRestaurants.length : filteredRestaurants.length;

  const winningGenreSpots = useMemo(() => {
    if (!winningGenre) return [];
    const list = genreModeRestaurants.filter((s) => s.genre === winningGenre);
    if (userLocation && filters.sortByDistance) {
      return [...list].sort(
        (a, b) => (distanceBySpotId[a.id] ?? 9999) - (distanceBySpotId[b.id] ?? 9999)
      );
    }
    return list;
  }, [winningGenre, genreModeRestaurants, userLocation, filters.sortByDistance, distanceBySpotId]);

  const handleTurnCrank = () => {
    if (isAnimating || activePoolCount === 0) return;

    clearAllTimers();
    setRollNonce((n) => n + 1);
    setCrankRotation((deg) => deg + 540);
    setStage('cranking');

    if (mode === 'genre') {
      if (eligibleGenres.length === 0) {
        setStage('idle');
        return;
      }
      let targetGenre = eligibleGenres[Math.floor(Math.random() * eligibleGenres.length)];
      if (eligibleGenres.length > 1 && targetGenre === winningGenre) {
        const others = eligibleGenres.filter((g) => g !== winningGenre);
        targetGenre = others[Math.floor(Math.random() * others.length)];
      }

      const t1 = window.setTimeout(() => {
        setActiveCapsuleGenre(targetGenre);
        setStage('dropping');
      }, 550);

      const t2 = window.setTimeout(() => {
        setStage('cracking');
      }, 980);

      const t3 = window.setTimeout(() => {
        setWinningGenre(targetGenre);
        setStage('revealed');
      }, 1420);

      timersRef.current.push(t1, t2, t3);
      return;
    }

    // Spot & Dish Capsule Mode
    let targetSpot = filteredRestaurants[Math.floor(Math.random() * filteredRestaurants.length)];
    if (filteredRestaurants.length > 1 && selectedSpot && targetSpot.id === selectedSpot.id) {
      const others = filteredRestaurants.filter((s) => s.id !== selectedSpot.id);
      targetSpot = others[Math.floor(Math.random() * others.length)];
    }

    const t1 = window.setTimeout(() => {
      setActiveCapsuleGenre(targetSpot.genre);
      setStage('dropping');
    }, 550);

    const t2 = window.setTimeout(() => {
      setStage('cracking');
    }, 980);

    const t3 = window.setTimeout(() => {
      onSelectSpot(targetSpot);
      setStage('revealed');
    }, 1420);

    timersRef.current.push(t1, t2, t3);
  };

  const handlePickOneFromWinningGenre = () => {
    if (winningGenreSpots.length === 0) return;
    let pick = winningGenreSpots[Math.floor(Math.random() * winningGenreSpots.length)];
    if (winningGenreSpots.length > 1 && selectedSpot && pick.id === selectedSpot.id) {
      const others = winningGenreSpots.filter((s) => s.id !== selectedSpot.id);
      pick = others[Math.floor(Math.random() * others.length)];
    }
    setActiveCapsuleGenre(pick.genre);
    onSelectSpot(pick);
    setStage('revealed');
  };

  const handleViewAllInGenre = () => {
    if (!winningGenre) return;
    onApplyGenreFilter(winningGenre);
    const el = document.getElementById('spots-grid');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const showSpotTicket =
    selectedSpot !== null &&
    (mode === 'spot' || winningGenre === null || selectedSpot.genre === winningGenre);

  const selectedDistKm = selectedSpot ? distanceBySpotId[selectedSpot.id] : undefined;
  const selectedWalkEst =
    selectedDistKm !== undefined ? formatWalkEstimate(selectedDistKm, lang) : null;
  const activeGenreColor = GENRE_LABELS[activeCapsuleGenre].hexColor;
  const selectedPulsed = selectedSpot ? pulsedIds.has(selectedSpot.id) : false;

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
                isAnimating ? 'animate-bulb-blink [animation-delay:120ms]' : ''
              }`}
            />
            <span
              className={`w-3 h-3 rounded-full bg-white border-2 border-[#1E1B18] ${
                isAnimating ? 'animate-bulb-blink [animation-delay:240ms]' : ''
              }`}
            />
          </div>
          <span className="font-black text-xs sm:text-sm tracking-wide flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-[#FACC15] shrink-0" />
            {t.marqueeTitle}
          </span>
        </div>

        <span className="cct-badge bg-[#FACC15] text-[#1E1B18] text-xs font-black px-2.5 py-0.5 rounded-full">
          {t.poolCount(activePoolCount)}
        </span>
      </div>

      <div className="p-4 sm:p-6 lg:p-7 space-y-6">
        {/* Dual Mode Switcher */}
        <div className="grid grid-cols-2 gap-3 max-w-xl mx-auto">
          <button
            type="button"
            onClick={() => handleModeSwitch('genre')}
            className={`cct-btn px-3 sm:px-4 py-3 text-left flex items-center gap-2.5 ${
              mode === 'genre'
                ? 'bg-[#FACC15] text-[#1E1B18]'
                : 'bg-white text-[#57534E] hover:bg-[#FFF8E7]'
            }`}
          >
            <span className="w-9 h-9 rounded-xl bg-white border-2 border-[#1E1B18] flex items-center justify-center shrink-0">
              <PineappleBunIcon className="w-7 h-7" />
            </span>
            <div className="min-w-0">
              <p className="font-black text-sm sm:text-base leading-tight truncate">{t.modeGenre}</p>
              <p className="text-[11px] font-bold opacity-80 truncate">{t.modeGenreSub}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleModeSwitch('spot')}
            className={`cct-btn px-3 sm:px-4 py-3 text-left flex items-center gap-2.5 ${
              mode === 'spot'
                ? 'bg-[#10B981] text-white'
                : 'bg-white text-[#57534E] hover:bg-[#FFF8E7]'
            }`}
          >
            <span className="w-9 h-9 rounded-xl bg-white border-2 border-[#1E1B18] flex items-center justify-center shrink-0">
              <MilkTeaIcon className="w-7 h-7" />
            </span>
            <div className="min-w-0">
              <p className="font-black text-sm sm:text-base leading-tight truncate">{t.modeSpot}</p>
              <p className="text-[11px] font-bold opacity-90 truncate">{t.modeSpotSub}</p>
            </div>
          </button>
        </div>

        {/* Main 2-Column Layout: Deluxe 扭蛋機 Cabinet + Opened Capsule Ticket */}
        <div className="grid lg:grid-cols-[1.08fr_1fr] gap-6 items-stretch">
          {/* LEFT: Deluxe Cartoon 扭蛋機 Cabinet */}
          <div className="flex flex-col items-center justify-between gap-4">
            <div
              className={`w-full max-w-md mx-auto select-none ${
                stage === 'cranking' ? 'animate-gacha-shake' : ''
              }`}
            >
              {/* 1. Arched Diner Top Cap */}
              <div className="mx-3 bg-[#EF4444] border-[3.5px] border-b-0 border-[#1E1B18] rounded-t-[2rem] px-4 py-2.5 flex items-center justify-between shadow-[4px_0px_0px_#1E1B18]">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#FACC15] border-2 border-[#1E1B18]" />
                  <span className="text-xs font-black text-white tracking-wider">
                    小屁孩扭蛋機
                  </span>
                </div>
                <span className="bg-[#FACC15] text-[#1E1B18] border-2 border-[#1E1B18] rounded-full px-2.5 py-0.5 text-[11px] font-black shadow-[1.5px_1.5px_0px_#1E1B18]">
                  {t.gachaFreeCoin}
                </span>
              </div>

              {/* 2. Panoramic Glass Capsule Dome */}
              <div className="gacha-dome-glass rounded-[1.75rem] h-52 sm:h-56 relative overflow-hidden">
                {/* Subtle Cha Chaan Teng tile band at bottom of dome */}
                <div className="absolute inset-x-0 bottom-0 h-5 bg-[#10B981]/20 border-t-2 border-dashed border-[#1E1B18]/20" />

                {/* 12 Tumbling Two-Tone Cartoon Capsules */}
                {DOME_CAPSULES.map((cap) => (
                  <div
                    key={cap.id}
                    style={{
                      left: cap.left,
                      top: cap.top,
                      animationDelay: `${cap.delayMs}ms`,
                    }}
                    className={`absolute ${
                      stage === 'cranking' ? cap.tumbleClass : 'animate-capsule-float'
                    }`}
                  >
                    <div style={{ transform: `rotate(${cap.rotate}deg)` }}>
                      <TwoToneCapsule genre={cap.genre} shellColor={cap.shellColor} />
                    </div>
                  </div>
                ))}

                {/* Glossy Comic Glass Reflection Arcs */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-4 w-20 h-6 rounded-full bg-white/70 -rotate-12 blur-[0.5px]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-11 left-3 w-4 h-12 rounded-full bg-white/55 -rotate-6"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-5 w-16 h-3 rounded-full bg-white/50 rotate-12"
                />
              </div>

              {/* 3. Jade Mosaic Waist Trim */}
              <div className="mx-2 h-3.5 cct-tile-strip border-x-[3.5px] border-[#1E1B18]" />

              {/* 4. Red Mechanical Control Deck (Coin Slot + Interactive Crank + Exit Chute) */}
              <div className="mx-1 bg-[#EF4444] border-[3.5px] border-t-0 border-[#1E1B18] rounded-b-[1.75rem] shadow-[5px_5px_0px_#1E1B18] p-4 grid grid-cols-[0.8fr_1.15fr_1fr] gap-2.5 items-center">
                {/* Coin Slot Plate */}
                <div className="bg-[#FFFBEB] border-[2.5px] border-[#1E1B18] rounded-xl p-2 flex flex-col items-center justify-center gap-1 shadow-[2px_2px_0px_#1E1B18]">
                  <span className="text-[10px] font-black text-[#1E1B18] leading-none">
                    {t.gachaCoinSlot}
                  </span>
                  <div className="w-6 h-10 rounded-md bg-[#E7DEC8] border-2 border-[#1E1B18] flex items-center justify-center">
                    <div className="w-1.5 h-6 rounded-full bg-[#1E1B18]" />
                  </div>
                  <span className="text-[9px] font-black text-[#EF4444]">$0 HKD</span>
                </div>

                {/* Interactive Cross-Handle Crank Dial */}
                <div className="flex flex-col items-center justify-center gap-1">
                  <button
                    type="button"
                    onClick={handleTurnCrank}
                    disabled={isAnimating || activePoolCount === 0}
                    aria-label={mode === 'genre' ? t.spinGenreBtn : t.spinSpotBtn}
                    className="group relative w-20 h-20 sm:w-22 sm:h-22 rounded-full bg-[#FACC15] hover:bg-[#FDE047] disabled:opacity-75 border-[3.5px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                  >
                    {/* Outer mechanical gear notches */}
                    <span className="absolute inset-1.5 rounded-full border-2 border-dashed border-[#B45309]/70" />
                    {/* Rotating Cross Handle */}
                    <div
                      style={{ transform: `rotate(${crankRotation}deg)` }}
                      className="w-14 h-5 rounded-full bg-[#FFFBEB] border-[3px] border-[#1E1B18] shadow-[1.5px_1.5px_0px_#1E1B18] transition-transform duration-500 ease-in-out flex items-center justify-center relative"
                    >
                      <span className="w-4 h-4 rounded-full bg-[#EF4444] border-2 border-[#1E1B18]" />
                    </div>
                  </button>
                  <span className="text-[10px] font-black text-[#FEF08A] tracking-wide uppercase">
                    {t.gachaCrankHint}
                  </span>
                </div>

                {/* Hinged Capsule Exit Chute */}
                <div className="flex flex-col items-center gap-1">
                  <div className="gacha-chute w-full h-20 rounded-xl relative overflow-hidden flex items-center justify-center">
                    {/* Top Metallic Flap */}
                    <div
                      className={`absolute top-0 inset-x-0 h-5 bg-[#44403C] border-b-2 border-[#1E1B18] transition-transform origin-top duration-200 ${
                        stage === 'dropping' ? '-rotate-45' : 'rotate-0'
                      }`}
                    />
                    {stage === 'dropping' || stage === 'cracking' || stage === 'revealed' ? (
                      <div key={`chute-${rollNonce}`} className="animate-capsule-drop pt-2">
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

            {/* Big Chunky Lever CTA Button or Zero-Match Guardrail */}
            <div className="w-full max-w-md mx-auto">
              {activePoolCount === 0 ? (
                <div className="rounded-xl bg-white border-[3px] border-[#1E1B18] shadow-[4px_4px_0px_#1E1B18] p-3.5 text-center space-y-2">
                  <p className="font-black text-sm text-[#1E1B18]">{t.zeroPoolTitle}</p>
                  <p className="text-xs font-semibold text-[#57534E]">{t.zeroPoolSub}</p>
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="cct-btn bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1B18] font-black text-sm px-4 py-2 inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {t.resetFiltersBtn}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleTurnCrank}
                  disabled={isAnimating}
                  className="cct-btn w-full bg-[#EF4444] hover:bg-[#DC2626] disabled:opacity-80 text-white font-black text-base sm:text-lg py-3.5 px-5 flex items-center justify-center gap-2"
                >
                  <Sparkles className={`w-5 h-5 text-[#FACC15] ${isAnimating ? 'animate-spin' : ''}`} />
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

          {/* RIGHT: Cracking Capsule Pedestal & Winner Order Ticket */}
          <div className="cct-card bg-white p-4 sm:p-5 flex flex-col justify-between">
            {isAnimating ? (
              <div className="flex-1 py-8 flex flex-col items-center justify-center text-center gap-4">
                {stage === 'cranking' && (
                  <>
                    <div className="w-24 h-24 rounded-full bg-[#FEF3C7] border-[3.5px] border-[#1E1B18] shadow-[4px_4px_0px_#1E1B18] flex items-center justify-center animate-gacha-shake">
                      <TwoToneCapsule genre="cha_chaan_teng" shellColor="#EF4444" size="md" />
                    </div>
                    <p className="font-black text-base sm:text-lg text-[#1E1B18]">
                      {t.stageCranking}
                    </p>
                  </>
                )}

                {stage === 'dropping' && (
                  <>
                    <div key={`drop-${rollNonce}`} className="animate-capsule-drop">
                      <div className="w-24 h-24 rounded-full border-[3.5px] border-[#1E1B18] shadow-[4px_4px_0px_#1E1B18] overflow-hidden flex flex-col">
                        <div className="h-1/2 bg-white flex items-end justify-center">
                          <span className="text-2xl font-black text-[#1E1B18] translate-y-1">?</span>
                        </div>
                        <div className="h-[3px] bg-[#1E1B18]" />
                        <div className="flex-1" style={{ backgroundColor: activeGenreColor }} />
                      </div>
                    </div>
                    <p className="font-black text-base sm:text-lg text-[#EF4444]">
                      {t.stageDropping}
                    </p>
                  </>
                )}

                {stage === 'cracking' && (
                  <>
                    <div className="relative w-32 h-32 flex items-center justify-center">
                      {/* Top Half Popping Open */}
                      <div className="absolute top-3 w-20 h-10 rounded-t-full bg-white border-[3px] border-[#1E1B18] animate-capsule-top-pop z-10" />
                      {/* Starburst + Winning Food Icon */}
                      <div
                        className={`w-20 h-20 rounded-2xl border-[3px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] flex items-center justify-center animate-starburst z-20 ${GENRE_LABELS[activeCapsuleGenre].bgClass}`}
                      >
                        <GenreFoodIcon genre={activeCapsuleGenre} className="w-14 h-14" />
                      </div>
                      {/* Bottom Half Popping Open */}
                      <div
                        className="absolute bottom-3 w-20 h-10 rounded-b-full border-[3px] border-[#1E1B18] animate-capsule-bottom-pop z-10"
                        style={{ backgroundColor: activeGenreColor }}
                      />
                    </div>
                    <p className="font-black text-base sm:text-lg text-[#10B981]">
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
                    {winningGenreSpots.length} {lang === 'zh' ? '間符合' : 'matches'}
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
                  {winningGenreSpots.slice(0, 3).map((spot) => {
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
                            {DISTRICT_LABELS[spot.district][lang]} • {spot.priceTier}
                            {spotDist !== undefined ? ` • 📍 ${formatDistance(spotDist, lang)}` : ''}
                          </p>
                        </div>
                        <span className="text-xs font-black text-[#EF4444] shrink-0">→</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handlePickOneFromWinningGenre}
                    className="cct-btn bg-[#10B981] hover:bg-[#059669] text-white font-black text-xs sm:text-sm py-2.5 px-3 flex items-center justify-center gap-1.5"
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
                    <span>{t.filterAllInGenreBtn(winningGenreSpots.length)}</span>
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
                        {DISTRICT_LABELS[selectedSpot.district][lang]}
                      </span>
                      <span
                        className={`inline-flex items-center border-2 border-[#1E1B18] rounded-md px-2 py-0.5 ${GENRE_LABELS[selectedSpot.genre].bgClass}`}
                      >
                        {GENRE_LABELS[selectedSpot.genre][lang]}
                      </span>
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

                  {/* Phase 4: Tried & Loved Pulse Button */}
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

                {/* One-Tap Navigation & OpenRice CTAs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                  <a
                    href={getGoogleMapsUrl(selectedSpot, userLocation)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cct-btn bg-[#10B981] hover:bg-[#059669] text-white font-black text-xs sm:text-sm py-2.5 px-3 flex items-center justify-center gap-1.5"
                  >
                    <Navigation className="w-4 h-4 shrink-0" />
                    <span>{t.googleMapsBtn}</span>
                  </a>
                  <a
                    href={getOpenRiceUrl(selectedSpot, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cct-btn bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1B18] font-black text-xs sm:text-sm py-2.5 px-3 flex items-center justify-center gap-1.5"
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
                  <TwoToneCapsule genre="cha_chaan_teng" shellColor="#EF4444" size="md" />
                </div>
                <p className="font-bold text-sm sm:text-base text-[#44403C] max-w-xs">
                  {t.gachaIdlePrompt}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
