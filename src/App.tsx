import { useMemo, useState } from 'react';
import { RotateCcw, UtensilsCrossed } from 'lucide-react';
import { FilterBar } from './components/FilterBar';
import { RascalMascotIcon } from './components/FoodIcons';
import { RestaurantCard } from './components/RestaurantCard';
import { RisingStarsShelf } from './components/RisingStarsShelf';
import { SlotMachine } from './components/SlotMachine';
import { UI_COPY } from './data/i18n';
import { MOCK_RESTAURANTS } from './data/mockRestaurants';
import type { FilterState, GenreId, Language, RandomiserMode, Restaurant } from './types/food';

const DEFAULT_FILTERS: FilterState = {
  district: 'all',
  genre: 'all',
  priceTier: 'all',
  bookingOnly: false,
  risingOnly: false,
};

export function App() {
  const [lang, setLang] = useState<Language>('zh');
  const [mode, setMode] = useState<RandomiserMode>('spot');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedSpot, setSelectedSpot] = useState<Restaurant | null>(null);

  const t = UI_COPY[lang];

  const risingSpots = useMemo(
    () => MOCK_RESTAURANTS.filter((spot) => spot.isRisingStar),
    []
  );

  const filteredRestaurants = useMemo(() => {
    return MOCK_RESTAURANTS.filter((spot) => {
      if (filters.district !== 'all' && spot.district !== filters.district) return false;
      if (filters.genre !== 'all' && spot.genre !== filters.genre) return false;
      if (filters.priceTier !== 'all' && spot.priceTier !== filters.priceTier) return false;
      if (filters.bookingOnly && !spot.hasOpenRiceBooking) return false;
      if (filters.risingOnly && !spot.isRisingStar) return false;
      return true;
    });
  }, [filters]);

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleApplyGenreFilter = (genre: GenreId) => {
    setFilters((prev) => ({ ...prev, genre }));
  };

  const handleSelectSpotAndScrollTop = (spot: Restaurant) => {
    setSelectedSpot(spot);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Classic Cha Chaan Teng Mosaic Tile Strip */}
      <div className="cct-tile-strip h-5 w-full" aria-hidden="true" />

      {/* Top Navigation Header */}
      <header className="sticky top-0 z-20 bg-[#FFF8E7]/95 backdrop-blur-sm border-b-[3px] border-[#1E1B18]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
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

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8 space-y-7">
        {/* Hero 3-Reel Food Slot Switcher */}
        <SlotMachine
          lang={lang}
          mode={mode}
          onModeChange={setMode}
          allRestaurants={MOCK_RESTAURANTS}
          filteredRestaurants={filteredRestaurants}
          filters={filters}
          selectedSpot={selectedSpot}
          onSelectSpot={setSelectedSpot}
          onApplyGenreFilter={handleApplyGenreFilter}
          onResetFilters={handleResetFilters}
        />

        {/* Rising Stars Feature Shelf */}
        <RisingStarsShelf
          lang={lang}
          risingSpots={risingSpots}
          selectedSpotId={selectedSpot?.id ?? null}
          risingOnlyActive={filters.risingOnly}
          onSelectSpot={handleSelectSpotAndScrollTop}
          onToggleRisingFilter={() =>
            setFilters((prev) => ({ ...prev, risingOnly: !prev.risingOnly }))
          }
        />

        {/* Smart HK Filters */}
        <FilterBar
          lang={lang}
          filters={filters}
          shownCount={filteredRestaurants.length}
          totalCount={MOCK_RESTAURANTS.length}
          onChange={setFilters}
          onReset={handleResetFilters}
        />

        {/* Filtered Restaurant Grid */}
        <section id="spots-grid" className="space-y-4 scroll-mt-24">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-black text-[#1E1B18] flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 text-[#EF4444]" />
              <span>{t.gridTitle}</span>
            </h2>
            <span className="text-xs sm:text-sm font-bold text-[#57534E]">
              {t.showingCount(filteredRestaurants.length, MOCK_RESTAURANTS.length)}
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
                  onSelect={handleSelectSpotAndScrollTop}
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
