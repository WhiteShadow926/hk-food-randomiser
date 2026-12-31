import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, UtensilsCrossed } from 'lucide-react';
import { FilterBar } from './components/FilterBar';
import { FoodMap } from './components/FoodMap';
import { RascalMascotIcon } from './components/FoodIcons';
import { GachaponMachine } from './components/GachaponMachine';
import { LocationBar } from './components/LocationBar';
import { RestaurantCard } from './components/RestaurantCard';
import { RisingStarsShelf } from './components/RisingStarsShelf';
import { UI_COPY, matchesCravingScope } from './data/i18n';
import { MOCK_RESTAURANTS } from './data/mockRestaurants';
import {
  fetchCloudRestaurants,
  loadPulsedIdsToday,
  submitRestaurantPulse,
} from './services/supabaseFood';
import type {
  FilterState,
  GachaHistoryItem,
  GenreId,
  Language,
  RandomiserMode,
  Restaurant,
  UserLocation,
} from './types/food';
import { calculateDistanceKm, isInsideHongKong } from './utils/geo';

const HISTORY_STORAGE_KEY = 'rascal_gacha_track_record_v1';

const DEFAULT_FILTERS: FilterState = {
  scope: 'all',
  district: 'all',
  genre: 'all',
  priceTier: 'all',
  bookingOnly: false,
  risingOnly: false,
  maxDistanceKm: 'all',
  sortByDistance: true,
};

function enrichSeedDefaults(spots: Restaurant[]): Restaurant[] {
  return spots.map((spot, idx) => {
    const baseline =
      spot.baselineGrowthScore ?? (spot.isRisingStar ? 42 - (idx % 12) : 14 + (idx % 8));
    return {
      ...spot,
      baselineGrowthScore: baseline,
      pulseCount30d: spot.pulseCount30d ?? 0,
      risingScore: spot.risingScore ?? baseline,
    };
  });
}

function loadGachaHistory(): GachaHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GachaHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function App() {
  const [lang, setLang] = useState<Language>('zh');
  const [mode, setMode] = useState<RandomiserMode>('spot');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [restaurants, setRestaurants] = useState<Restaurant[]>(() =>
    enrichSeedDefaults(MOCK_RESTAURANTS)
  );
  const [cloudConnected, setCloudConnected] = useState(false);
  const [pulsedIds, setPulsedIds] = useState<Set<string>>(() => loadPulsedIdsToday());
  const [gachaHistory, setGachaHistory] = useState<GachaHistoryItem[]>(() => loadGachaHistory());
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [gpsNotice, setGpsNotice] = useState<string | null>(null);
  const [focusMapNonce, setFocusMapNonce] = useState(0);

  const t = UI_COPY[lang];

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(gachaHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [gachaHistory]);

  // Hydrate live cloud restaurants & merge cleanly with canonical local seed so new spots are never dropped
  useEffect(() => {
    let active = true;
    fetchCloudRestaurants().then(({ restaurants: cloudSpots, connected }) => {
      if (!active) return;
      if (connected && cloudSpots && cloudSpots.length > 0) {
        const cloudById = new Map(cloudSpots.map((spot) => [spot.id, spot]));
        const localBaseline = enrichSeedDefaults(MOCK_RESTAURANTS);
        const merged: Restaurant[] = localBaseline.map((localSpot) => {
          const remote = cloudById.get(localSpot.id);
          return remote ? { ...localSpot, ...remote } : localSpot;
        });
        const localIds = new Set(localBaseline.map((s) => s.id));
        for (const remote of cloudSpots) {
          if (!localIds.has(remote.id)) {
            merged.push(remote);
          }
        }
        setRestaurants(merged);
        setCloudConnected(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const selectedSpot = useMemo(
    () => restaurants.find((r) => r.id === selectedSpotId) ?? null,
    [restaurants, selectedSpotId]
  );

  const risingSpots = useMemo(() => {
    return [...restaurants]
      .filter((spot) => spot.isRisingStar)
      .sort((a, b) => (b.risingScore ?? 0) - (a.risingScore ?? 0));
  }, [restaurants]);

  const distanceBySpotId = useMemo<Record<string, number>>(() => {
    if (!userLocation) return {};
    const map: Record<string, number> = {};
    for (const spot of restaurants) {
      map[spot.id] = calculateDistanceKm(userLocation.lat, userLocation.lng, spot.lat, spot.lng);
    }
    return map;
  }, [userLocation, restaurants]);

  const filteredRestaurants = useMemo(() => {
    const filtered = restaurants.filter((spot) => {
      if (!matchesCravingScope(spot.genre, filters.scope)) return false;
      if (filters.district !== 'all' && spot.district !== filters.district) return false;
      if (filters.genre !== 'all' && spot.genre !== filters.genre) return false;
      if (filters.priceTier !== 'all' && spot.priceTier !== filters.priceTier) return false;
      if (filters.bookingOnly && !spot.hasOpenRiceBooking) return false;
      if (filters.risingOnly && !spot.isRisingStar) return false;
      if (userLocation && filters.maxDistanceKm !== 'all') {
        const dist = distanceBySpotId[spot.id];
        if (dist !== undefined && dist > filters.maxDistanceKm) return false;
      }
      return true;
    });

    if (userLocation && filters.sortByDistance) {
      return [...filtered].sort(
        (a, b) => (distanceBySpotId[a.id] ?? 9999) - (distanceBySpotId[b.id] ?? 9999)
      );
    }

    return filtered;
  }, [restaurants, filters, userLocation, distanceBySpotId]);

  const handleAddHistory = (item: GachaHistoryItem) => {
    setGachaHistory((prev) => [item, ...prev]);
  };

  const handleRemoveHistory = (key: string) => {
    setGachaHistory((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearHistory = () => {
    setGachaHistory([]);
  };

  const handlePulseSpot = (spot: Restaurant) => {
    if (pulsedIds.has(spot.id)) return;

    setPulsedIds((prev) => new Set(prev).add(spot.id));
    setRestaurants((prev) =>
      prev.map((item) =>
        item.id === spot.id
          ? {
              ...item,
              pulseCount30d: (item.pulseCount30d ?? 0) + 1,
              risingScore: (item.risingScore ?? 0) + 5,
            }
          : item
      )
    );

    void submitRestaurantPulse(spot.id).then((res) => {
      if (res.cloudSynced && res.pulseCount30d !== undefined && res.risingScore !== undefined) {
        setCloudConnected(true);
        setRestaurants((prev) =>
          prev.map((item) =>
            item.id === spot.id
              ? {
                  ...item,
                  pulseCount30d: res.pulseCount30d,
                  risingScore: res.risingScore,
                }
              : item
          )
        );
      }
    });
  };

  const handleLocateGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsNotice(t.gpsUnsupportedMsg);
      return;
    }

    setIsLocating(true);
    setGpsNotice(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({
          lat: latitude,
          lng: longitude,
          source: 'gps',
        });
        setFilters((prev) => ({ ...prev, sortByDistance: true }));
        setIsLocating(false);

        if (!isInsideHongKong(latitude, longitude)) {
          setGpsNotice(t.gpsOutsideHkMsg);
        }
      },
      () => {
        setIsLocating(false);
        setGpsNotice(t.gpsDeniedMsg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleSelectPresetLocation = (preset: {
    lat: number;
    lng: number;
    labelZh: string;
    labelEn: string;
  }) => {
    setGpsNotice(null);
    setUserLocation({
      lat: preset.lat,
      lng: preset.lng,
      source: 'preset',
      labelZh: preset.labelZh,
      labelEn: preset.labelEn,
    });
    setFilters((prev) => ({ ...prev, sortByDistance: true }));
  };

  const handleClearLocation = () => {
    setUserLocation(null);
    setGpsNotice(null);
    setFilters((prev) => ({ ...prev, maxDistanceKm: 'all' }));
  };

  const handleResetFilters = () => {
    setFilters((prev) => ({
      ...DEFAULT_FILTERS,
      sortByDistance: prev.sortByDistance,
    }));
  };

  const handleApplyGenreFilter = (genre: GenreId) => {
    setFilters((prev) => ({
      ...prev,
      genre,
      scope: matchesCravingScope(genre, prev.scope) ? prev.scope : 'all',
    }));
  };

  const handleSelectSpot = (spot: Restaurant) => {
    setSelectedSpotId(spot.id);
  };

  const handleSelectSpotAndScrollTop = (spot: Restaurant) => {
    setSelectedSpotId(spot.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShowOnMap = (spot: Restaurant) => {
    setSelectedSpotId(spot.id);
    setFocusMapNonce((n) => n + 1);
    const el = document.getElementById('food-map');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Classic Cha Chaan Teng Mosaic Tile Strip */}
      <div className="cct-tile-strip h-5 w-full" aria-hidden="true" />

      {/* Top Navigation Header */}
      <header className="sticky top-0 z-50 bg-[#FFF8E7]/95 backdrop-blur-sm border-b-[3px] border-[#1E1B18]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#FACC15] border-[3px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] flex items-center justify-center shrink-0">
              <RascalMascotIcon className="w-10 h-10" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-none text-[#1E1B18]">
                  {t.brandMain}
                </h1>
                <span className="cct-badge hidden sm:inline-block bg-[#10B981] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {t.phasePill}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#57534E] truncate mt-0.5">
                {t.brandSub}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'zh' ? 'en' : 'zh'))}
            className="cct-btn bg-[#FACC15] hover:bg-[#FDE047] px-3.5 py-2 font-black text-sm sm:text-base flex items-center gap-1.5 shrink-0"
            aria-label="Toggle language between Traditional Chinese and English"
          >
            <span
              className={lang === 'zh' ? 'underline decoration-2 underline-offset-2' : 'opacity-50'}
            >
              繁
            </span>
            <span className="opacity-40">/</span>
            <span
              className={lang === 'en' ? 'underline decoration-2 underline-offset-2' : 'opacity-50'}
            >
              EN
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 sm:py-8 space-y-7">
        {/* Hero Deluxe Cha Chaan Teng 扭蛋機 + Craving Scope + Location Lock + Side-by-Side Track Record */}
        <GachaponMachine
          lang={lang}
          mode={mode}
          onModeChange={setMode}
          allRestaurants={restaurants}
          filteredRestaurants={filteredRestaurants}
          filters={filters}
          userLocation={userLocation}
          distanceBySpotId={distanceBySpotId}
          selectedSpot={selectedSpot}
          pulsedIds={pulsedIds}
          history={gachaHistory}
          onSelectSpot={handleSelectSpot}
          onPulseSpot={handlePulseSpot}
          onAddHistory={handleAddHistory}
          onRemoveHistory={handleRemoveHistory}
          onClearHistory={handleClearHistory}
          onChangeFilters={setFilters}
          onRequestLocation={handleLocateGps}
          onApplyGenreFilter={handleApplyGenreFilter}
          onResetFilters={handleResetFilters}
        />

        {/* Phase 3: Browser GPS & HK Hub Location Bar */}
        <LocationBar
          lang={lang}
          userLocation={userLocation}
          isLocating={isLocating}
          gpsNotice={gpsNotice}
          sortByDistance={filters.sortByDistance}
          onLocateGps={handleLocateGps}
          onSelectPreset={handleSelectPresetLocation}
          onClearLocation={handleClearLocation}
          onToggleSortByDistance={() =>
            setFilters((prev) => ({ ...prev, sortByDistance: !prev.sortByDistance }))
          }
        />

        {/* Phase 3: Interactive Leaflet + OpenStreetMap Map View */}
        <FoodMap
          lang={lang}
          restaurants={filteredRestaurants}
          selectedSpot={selectedSpot}
          userLocation={userLocation}
          distanceBySpotId={distanceBySpotId}
          focusMapNonce={focusMapNonce}
          onSelectSpot={handleSelectSpot}
        />

        {/* Rising Stars Feature Shelf (Live Cloud Synced) */}
        <RisingStarsShelf
          lang={lang}
          risingSpots={risingSpots}
          selectedSpotId={selectedSpot?.id ?? null}
          risingOnlyActive={filters.risingOnly}
          cloudConnected={cloudConnected}
          onSelectSpot={handleSelectSpotAndScrollTop}
          onToggleRisingFilter={() =>
            setFilters((prev) => ({ ...prev, risingOnly: !prev.risingOnly }))
          }
        />

        {/* Smart HK Filters */}
        <FilterBar
          lang={lang}
          filters={filters}
          userLocation={userLocation}
          shownCount={filteredRestaurants.length}
          totalCount={restaurants.length}
          onChange={setFilters}
          onReset={handleResetFilters}
          onRequestLocation={handleLocateGps}
        />

        {/* Filtered Restaurant Grid */}
        <section id="spots-grid" className="space-y-4 scroll-mt-24">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-black text-[#1E1B18] flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 text-[#EF4444]" />
              <span>{t.gridTitle}</span>
            </h2>
            <span className="text-xs sm:text-sm font-bold text-[#57534E]">
              {t.showingCount(filteredRestaurants.length, restaurants.length)}
            </span>
          </div>

          {filteredRestaurants.length === 0 ? (
            <div className="cct-card bg-[#FFFBEB] p-8 text-center space-y-3">
              <p className="text-lg font-black text-[#1E1B18]">{t.gridEmptyTitle}</p>
              <p className="text-sm font-medium text-[#57534E]">{t.gridEmptySub}</p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="cct-btn bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1B18] font-black text-sm px-5 py-2.5 inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.resetFiltersBtn}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRestaurants.map((spot) => (
                <RestaurantCard
                  key={spot.id}
                  spot={spot}
                  lang={lang}
                  isSelected={selectedSpot?.id === spot.id}
                  isPulsed={pulsedIds.has(spot.id)}
                  distanceKm={distanceBySpotId[spot.id]}
                  userLocation={userLocation}
                  onSelect={handleSelectSpotAndScrollTop}
                  onShowOnMap={handleShowOnMap}
                  onPulseSpot={handlePulseSpot}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t-[3px] border-[#1E1B18] bg-[#FFFBEB] py-4 px-4 text-center text-xs sm:text-sm font-bold text-[#57534E]">
        {t.footerNote}
      </footer>
    </div>
  );
}

export default App;
