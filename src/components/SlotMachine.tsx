import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarCheck,
  Dices,
  ExternalLink,
  Filter,
  Flame,
  MapPin,
  Navigation,
  RotateCcw,
  Sparkles,
  Target,
  Utensils,
} from 'lucide-react';
import {
  ALL_DISTRICTS,
  ALL_GENRES,
  DISTRICT_LABELS,
  GENRE_LABELS,
  UI_COPY,
} from '../data/i18n';
import type {
  DistrictId,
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

interface SlotMachineProps {
  lang: Language;
  mode: RandomiserMode;
  onModeChange: (mode: RandomiserMode) => void;
  allRestaurants: Restaurant[];
  filteredRestaurants: Restaurant[];
  filters: FilterState;
  userLocation: UserLocation | null;
  distanceBySpotId: Record<string, number>;
  selectedSpot: Restaurant | null;
  onSelectSpot: (spot: Restaurant) => void;
  onApplyGenreFilter: (genre: GenreId) => void;
  onResetFilters: () => void;
}

export function SlotMachine({
  lang,
  mode,
  onModeChange,
  allRestaurants,
  filteredRestaurants,
  filters,
  userLocation,
  distanceBySpotId,
  selectedSpot,
  onSelectSpot,
  onApplyGenreFilter,
  onResetFilters,
}: SlotMachineProps) {
  const t = UI_COPY[lang];

  // In Genre Mode, respect district/price/booking/rising/distance filters (ignore active genre filter so all eligible genres can spin)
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

  const [isSpinning, setIsSpinning] = useState(false);
  const [lockedReels, setLockedReels] = useState<[boolean, boolean, boolean]>([false, false, false]);

  const [genreReels, setGenreReels] = useState<[GenreId, GenreId, GenreId]>([
    'cha_chaan_teng',
    'dim_sum',
    'noodles',
  ]);
  const [spotReelDistrict, setSpotReelDistrict] = useState<DistrictId>('central_sheung_wan');
  const [spotReelGenre, setSpotReelGenre] = useState<GenreId>('cha_chaan_teng');
  const [spotReelItem, setSpotReelItem] = useState<Restaurant>(allRestaurants[0]);

  const [winningGenre, setWinningGenre] = useState<GenreId | null>(null);
  const [spinNonce, setSpinNonce] = useState(0);

  const timersRef = useRef<{ intervals: number[]; timeouts: number[] }>({
    intervals: [],
    timeouts: [],
  });

  const clearAllTimers = () => {
    for (const id of timersRef.current.intervals) window.clearInterval(id);
    for (const id of timersRef.current.timeouts) window.clearTimeout(id);
    timersRef.current = { intervals: [], timeouts: [] };
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  const handleModeSwitch = (nextMode: RandomiserMode) => {
    if (nextMode === mode) return;
    clearAllTimers();
    setIsSpinning(false);
    setLockedReels([false, false, false]);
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

  const handleSpin = () => {
    if (isSpinning || activePoolCount === 0) return;

    clearAllTimers();
    setIsSpinning(true);
    setLockedReels([false, false, false]);
    setSpinNonce((n) => n + 1);

    if (mode === 'genre') {
      if (eligibleGenres.length === 0) {
        setIsSpinning(false);
        return;
      }
      let targetGenre = eligibleGenres[Math.floor(Math.random() * eligibleGenres.length)];
      if (eligibleGenres.length > 1 && targetGenre === winningGenre) {
        const others = eligibleGenres.filter((g) => g !== winningGenre);
        targetGenre = others[Math.floor(Math.random() * others.length)];
      }

      const cyclePool = eligibleGenres.length >= 3 ? eligibleGenres : ALL_GENRES;

      const i1 = window.setInterval(() => {
        setGenreReels((prev) => [
          cyclePool[Math.floor(Math.random() * cyclePool.length)],
          prev[1],
          prev[2],
        ]);
      }, 75);

      const i2 = window.setInterval(() => {
        setGenreReels((prev) => [
          prev[0],
          cyclePool[Math.floor(Math.random() * cyclePool.length)],
          prev[2],
        ]);
      }, 85);

      const i3 = window.setInterval(() => {
        setGenreReels((prev) => [
          prev[0],
          prev[1],
          cyclePool[Math.floor(Math.random() * cyclePool.length)],
        ]);
      }, 95);

      timersRef.current.intervals.push(i1, i2, i3);

      const t1 = window.setTimeout(() => {
        window.clearInterval(i1);
        setGenreReels((prev) => [targetGenre, prev[1], prev[2]]);
        setLockedReels((prev) => [true, prev[1], prev[2]]);
      }, 660);

      const t2 = window.setTimeout(() => {
        window.clearInterval(i2);
        setGenreReels((prev) => [prev[0], targetGenre, prev[2]]);
        setLockedReels((prev) => [prev[0], true, prev[2]]);
      }, 1040);

      const t3 = window.setTimeout(() => {
        window.clearInterval(i3);
        setGenreReels([targetGenre, targetGenre, targetGenre]);
        setLockedReels([true, true, true]);
        setWinningGenre(targetGenre);
        setIsSpinning(false);
      }, 1420);

      timersRef.current.timeouts.push(t1, t2, t3);
      return;
    }

    // Spot / Dish Mode
    let targetSpot = filteredRestaurants[Math.floor(Math.random() * filteredRestaurants.length)];
    if (filteredRestaurants.length > 1 && selectedSpot && targetSpot.id === selectedSpot.id) {
      const others = filteredRestaurants.filter((s) => s.id !== selectedSpot.id);
      targetSpot = others[Math.floor(Math.random() * others.length)];
    }

    const i1 = window.setInterval(() => {
      setSpotReelDistrict(ALL_DISTRICTS[Math.floor(Math.random() * ALL_DISTRICTS.length)]);
    }, 75);

    const i2 = window.setInterval(() => {
      setSpotReelGenre(ALL_GENRES[Math.floor(Math.random() * ALL_GENRES.length)]);
    }, 85);

    const i3 = window.setInterval(() => {
      setSpotReelItem(filteredRestaurants[Math.floor(Math.random() * filteredRestaurants.length)]);
    }, 90);

    timersRef.current.intervals.push(i1, i2, i3);

    const t1 = window.setTimeout(() => {
      window.clearInterval(i1);
      setSpotReelDistrict(targetSpot.district);
      setLockedReels((prev) => [true, prev[1], prev[2]]);
    }, 660);

    const t2 = window.setTimeout(() => {
      window.clearInterval(i2);
      setSpotReelGenre(targetSpot.genre);
      setLockedReels((prev) => [prev[0], true, prev[2]]);
    }, 1040);

    const t3 = window.setTimeout(() => {
      window.clearInterval(i3);
      setSpotReelItem(targetSpot);
      setLockedReels([true, true, true]);
      onSelectSpot(targetSpot);
      setIsSpinning(false);
    }, 1420);

    timersRef.current.timeouts.push(t1, t2, t3);
  };

  const handlePickOneFromWinningGenre = () => {
    if (winningGenreSpots.length === 0) return;
    let pick = winningGenreSpots[Math.floor(Math.random() * winningGenreSpots.length)];
    if (winningGenreSpots.length > 1 && selectedSpot && pick.id === selectedSpot.id) {
      const others = winningGenreSpots.filter((s) => s.id !== selectedSpot.id);
      pick = others[Math.floor(Math.random() * others.length)];
    }
    setSpotReelDistrict(pick.district);
    setSpotReelGenre(pick.genre);
    setSpotReelItem(pick);
    onSelectSpot(pick);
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

  return (
    <section className="cct-card-lg bg-[#FFFBEB] overflow-hidden">
      {/* Neon Diner Marquee Top Bar */}
      <div className="bg-[#EF4444] text-white border-b-[3px] border-[#1E1B18] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span
              className={`w-3 h-3 rounded-full bg-[#FACC15] border-2 border-[#1E1B18] ${
                isSpinning ? 'animate-bulb-blink' : ''
              }`}
            />
            <span
              className={`w-3 h-3 rounded-full bg-[#10B981] border-2 border-[#1E1B18] ${
                isSpinning ? 'animate-bulb-blink [animation-delay:120ms]' : ''
              }`}
            />
            <span
              className={`w-3 h-3 rounded-full bg-white border-2 border-[#1E1B18] ${
                isSpinning ? 'animate-bulb-blink [animation-delay:240ms]' : ''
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

        {/* Main 3-Reel Slot Cabinet + Order Ticket */}
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6 items-stretch">
          {/* Left: 3-Reel Window & Spin CTA */}
          <div className="rounded-2xl bg-[#1E1B18] p-3 sm:p-4 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {mode === 'genre' ? (
                [0, 1, 2].map((idx) => {
                  const genre = genreReels[idx];
                  const locked = lockedReels[idx];
                  const label =
                    idx === 0 ? t.reelGenre1 : idx === 1 ? t.reelGenre2 : t.reelGenre3;
                  return (
                    <div key={idx} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[11px] font-black text-[#FDE68A] tracking-wide">
                          {label}
                        </span>
                        <span
                          className={`w-2.5 h-2.5 rounded-full border border-black ${
                            locked ? 'bg-[#10B981]' : isSpinning ? 'bg-[#FACC15] animate-pulse' : 'bg-[#57534E]'
                          }`}
                        />
                      </div>
                      <div className="cct-reel-window h-32 sm:h-36 p-2 flex flex-col items-center justify-center text-center gap-2 overflow-hidden">
                        <div
                          key={`${spinNonce}-${idx}-${locked ? 'locked' : 'spin'}`}
                          className={`flex flex-col items-center gap-1.5 ${
                            locked ? 'animate-reel-lock' : ''
                          }`}
                        >
                          <div
                            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-[#1E1B18] flex items-center justify-center ${GENRE_LABELS[genre].bgClass}`}
                          >
                            <GenreFoodIcon genre={genre} className="w-11 h-11 sm:w-12 sm:h-12" />
                          </div>
                          <p className="text-xs sm:text-sm font-black text-[#1E1B18] leading-tight line-clamp-2">
                            {GENRE_LABELS[genre][lang]}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <>
                  {/* Spot Mode Reel 1: District */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-black text-[#FDE68A] tracking-wide">
                        {t.reelSpot1}
                      </span>
                      <span
                        className={`w-2.5 h-2.5 rounded-full border border-black ${
                          lockedReels[0] ? 'bg-[#10B981]' : isSpinning ? 'bg-[#FACC15] animate-pulse' : 'bg-[#57534E]'
                        }`}
                      />
                    </div>
                    <div className="cct-reel-window h-32 sm:h-36 p-2 flex flex-col items-center justify-center text-center gap-2 overflow-hidden">
                      <div
                        key={`d-${spinNonce}-${lockedReels[0] ? 'locked' : 'spin'}`}
                        className={`flex flex-col items-center gap-2 ${
                          lockedReels[0] ? 'animate-reel-lock' : ''
                        }`}
                      >
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#ECFDF5] border-2 border-[#1E1B18] flex items-center justify-center">
                          <MapPin className="w-7 h-7 text-[#10B981]" />
                        </div>
                        <p className="text-xs sm:text-sm font-black text-[#1E1B18] leading-tight">
                          {DISTRICT_LABELS[spotReelDistrict][lang]}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Spot Mode Reel 2: Genre */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-black text-[#FDE68A] tracking-wide">
                        {t.reelSpot2}
                      </span>
                      <span
                        className={`w-2.5 h-2.5 rounded-full border border-black ${
                          lockedReels[1] ? 'bg-[#10B981]' : isSpinning ? 'bg-[#FACC15] animate-pulse' : 'bg-[#57534E]'
                        }`}
                      />
                    </div>
                    <div className="cct-reel-window h-32 sm:h-36 p-2 flex flex-col items-center justify-center text-center gap-2 overflow-hidden">
                      <div
                        key={`g-${spinNonce}-${lockedReels[1] ? 'locked' : 'spin'}`}
                        className={`flex flex-col items-center gap-1.5 ${
                          lockedReels[1] ? 'animate-reel-lock' : ''
                        }`}
                      >
                        <div
                          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 border-[#1E1B18] flex items-center justify-center ${GENRE_LABELS[spotReelGenre].bgClass}`}
                        >
                          <GenreFoodIcon genre={spotReelGenre} className="w-10 h-10 sm:w-11 sm:h-11" />
                        </div>
                        <p className="text-xs sm:text-sm font-black text-[#1E1B18] leading-tight">
                          {GENRE_LABELS[spotReelGenre][lang]}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Spot Mode Reel 3: Price + Spot */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-black text-[#FDE68A] tracking-wide">
                        {t.reelSpot3}
                      </span>
                      <span
                        className={`w-2.5 h-2.5 rounded-full border border-black ${
                          lockedReels[2] ? 'bg-[#10B981]' : isSpinning ? 'bg-[#FACC15] animate-pulse' : 'bg-[#57534E]'
                        }`}
                      />
                    </div>
                    <div className="cct-reel-window h-32 sm:h-36 p-2 flex flex-col items-center justify-center text-center gap-1.5 overflow-hidden">
                      <div
                        key={`s-${spinNonce}-${lockedReels[2] ? 'locked' : 'spin'}`}
                        className={`flex flex-col items-center gap-1.5 ${
                          lockedReels[2] ? 'animate-reel-lock' : ''
                        }`}
                      >
                        <span className="cct-badge bg-[#FACC15] text-[#1E1B18] text-xs font-black px-2 py-0.5 rounded-full">
                          HK{spotReelItem.priceTier}
                        </span>
                        <p className="text-xs sm:text-sm font-black text-[#1E1B18] leading-tight line-clamp-2">
                          {spotReelItem.nameZh}
                        </p>
                        <p className="text-[10px] font-bold text-[#57534E] line-clamp-1">
                          {spotReelItem.nameEn}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Spin Lever Button / Zero-Match Guardrail */}
            {activePoolCount === 0 ? (
              <div className="rounded-xl bg-[#FFF8E7] border-[3px] border-[#FACC15] p-3.5 text-center space-y-2">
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
                onClick={handleSpin}
                disabled={isSpinning}
                className="cct-btn w-full bg-[#EF4444] hover:bg-[#DC2626] disabled:opacity-80 text-white font-black text-lg sm:text-xl py-4 px-6 flex items-center justify-center gap-2.5"
              >
                <Dices className={`w-6 h-6 ${isSpinning ? 'animate-spin' : ''}`} />
                <span>
                  {isSpinning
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

          {/* Right: Order Ticket / Genre Jackpot Result Panel */}
          <div className="cct-card bg-white p-4 sm:p-5 flex flex-col justify-between">
            {mode === 'genre' && winningGenre && !showSpotTicket ? (
              <div key={`genre-${winningGenre}-${spinNonce}`} className="space-y-3.5 animate-pop-bounce">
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
              <div key={`spot-${selectedSpot.id}-${spinNonce}`} className="space-y-3 animate-pop-bounce">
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

                <div className="flex items-center gap-2 flex-wrap">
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
              <div className="py-6 flex-1 flex flex-col items-center justify-center text-center gap-3">
                <div className="w-20 h-20 rounded-2xl bg-[#FACC15] border-[3px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] flex items-center justify-center">
                  <PineappleBunIcon className="w-14 h-14" />
                </div>
                <p className="font-bold text-sm sm:text-base text-[#44403C] max-w-xs">
                  {t.slotIdlePrompt}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
