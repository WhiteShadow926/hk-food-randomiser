import type { Dispatch, SetStateAction } from 'react';
import { CalendarCheck, Flame, Navigation, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  ALL_DISTANCE_LIMITS,
  ALL_DISTRICTS,
  ALL_GENRES,
  ALL_PRICE_TIERS,
  DISTRICT_LABELS,
  GENRE_LABELS,
  UI_COPY,
  matchesCravingScope,
} from '../data/i18n';
import type { DistanceLimit, FilterState, GenreId, Language, UserLocation } from '../types/food';
import { GenreFoodIcon } from './FoodIcons';

interface FilterBarProps {
  lang: Language;
  filters: FilterState;
  userLocation: UserLocation | null;
  shownCount: number;
  totalCount: number;
  onChange: Dispatch<SetStateAction<FilterState>>;
  onReset: () => void;
  onRequestLocation: () => void;
}

export function FilterBar({
  lang,
  filters,
  userLocation,
  shownCount,
  totalCount,
  onChange,
  onReset,
  onRequestLocation,
}: FilterBarProps) {
  const t = UI_COPY[lang];
  const hasActiveFilter =
    filters.scope !== 'all' ||
    filters.district !== 'all' ||
    filters.genre !== 'all' ||
    filters.priceTier !== 'all' ||
    filters.maxDistanceKm !== 'all' ||
    filters.bookingOnly ||
    filters.risingOnly;

  const getDistanceLabel = (limit: DistanceLimit) => {
    if (limit === 'all') return t.distanceAny;
    if (limit === 1) return t.distanceWalk1km;
    if (limit === 3) return t.distance3km;
    return t.distance5km;
  };

  const handleDistanceClick = (limit: DistanceLimit) => {
    if (limit !== 'all' && !userLocation) {
      onRequestLocation();
      onChange((prev) => ({
        ...prev,
        district: 'all',
        maxDistanceKm: limit,
      }));
      return;
    }
    onChange((prev) => ({
      ...prev,
      district: limit !== 'all' ? 'all' : prev.district,
      maxDistanceKm: prev.maxDistanceKm === limit ? 'all' : limit,
    }));
  };

  const handleGenreClick = (g: GenreId) => {
    onChange((prev) => {
      const nextGenre = prev.genre === g ? 'all' : g;
      const scopeConflicts = nextGenre !== 'all' && !matchesCravingScope(nextGenre, prev.scope);
      return {
        ...prev,
        genre: nextGenre,
        scope: scopeConflicts ? 'all' : prev.scope,
      };
    });
  };

  return (
    <section className="cct-card bg-white p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-[#EF4444]" />
          <span>{t.filtersTitle}</span>
        </h2>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="cct-badge bg-[#FFF8E7] text-[#1E1B18] text-xs font-black px-2.5 py-1 rounded-full">
            {t.showingCount(shownCount, totalCount)}
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              className="cct-pill bg-[#EF4444] text-white text-xs font-black px-3 py-1 rounded-full inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.resetFiltersBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* District Pills */}
      <div className="space-y-1.5">
        <p className="text-xs font-black uppercase tracking-wide text-[#78716C]">
          {t.districtLabel}
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onChange((prev) => ({ ...prev, district: 'all' }))}
            className={`cct-pill px-3 py-1.5 rounded-full text-xs font-black ${
              filters.district === 'all'
                ? 'bg-[#1E1B18] text-[#FACC15]'
                : 'bg-[#FFF8E7] text-[#1E1B18] hover:bg-[#FEF3C7]'
            }`}
          >
            {t.allDistricts}
          </button>
          {ALL_DISTRICTS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() =>
                onChange((prev) => ({ ...prev, district: prev.district === d ? 'all' : d }))
              }
              className={`cct-pill px-3 py-1.5 rounded-full text-xs font-bold ${
                filters.district === d
                  ? 'bg-[#10B981] text-white'
                  : 'bg-white text-[#1E1B18] hover:bg-[#ECFDF5]'
              }`}
            >
              {DISTRICT_LABELS[d][lang]}
            </button>
          ))}
        </div>
      </div>

      {/* Genre Pills (all 12 genres including Drinks & Bar/Wine) */}
      <div className="space-y-1.5">
        <p className="text-xs font-black uppercase tracking-wide text-[#78716C]">{t.genreLabel}</p>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onChange((prev) => ({ ...prev, genre: 'all' }))}
            className={`cct-pill px-3 py-1.5 rounded-full text-xs font-black ${
              filters.genre === 'all'
                ? 'bg-[#1E1B18] text-[#FACC15]'
                : 'bg-[#FFF8E7] text-[#1E1B18] hover:bg-[#FEF3C7]'
            }`}
          >
            {t.allGenres}
          </button>
          {ALL_GENRES.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => handleGenreClick(g)}
              className={`cct-pill px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 ${
                filters.genre === g
                  ? `${GENRE_LABELS[g].bgClass} text-[#1E1B18] ring-2 ring-[#EF4444]`
                  : 'bg-white text-[#1E1B18] hover:bg-[#FFF8E7]'
              }`}
            >
              <GenreFoodIcon genre={g} className="w-5 h-5" />
              <span>{GENRE_LABELS[g][lang]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price, Distance Radius & Quick Toggles */}
      <div className="grid md:grid-cols-3 gap-4 pt-1">
        <div className="space-y-1.5">
          <p className="text-xs font-black uppercase tracking-wide text-[#78716C]">
            {t.priceLabel}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onChange((prev) => ({ ...prev, priceTier: 'all' }))}
              className={`cct-pill px-3 py-1.5 rounded-full text-xs font-black ${
                filters.priceTier === 'all'
                  ? 'bg-[#1E1B18] text-[#FACC15]'
                  : 'bg-[#FFF8E7] text-[#1E1B18]'
              }`}
            >
              {t.allPrices}
            </button>
            {ALL_PRICE_TIERS.map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    priceTier: prev.priceTier === tier ? 'all' : tier,
                  }))
                }
                className={`cct-pill px-3 py-1.5 rounded-full text-xs font-black ${
                  filters.priceTier === tier
                    ? 'bg-[#FACC15] text-[#1E1B18]'
                    : 'bg-white text-[#1E1B18] hover:bg-[#FFFBEB]'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-black uppercase tracking-wide text-[#78716C] flex items-center gap-1">
            <Navigation className="w-3.5 h-3.5 text-[#10B981]" />
            <span>{t.distanceLabel}</span>
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            {ALL_DISTANCE_LIMITS.map((limit) => (
              <button
                key={String(limit)}
                type="button"
                onClick={() => handleDistanceClick(limit)}
                className={`cct-pill px-3 py-1.5 rounded-full text-xs font-black ${
                  filters.maxDistanceKm === limit
                    ? limit === 'all'
                      ? 'bg-[#1E1B18] text-[#FACC15]'
                      : 'bg-[#10B981] text-white'
                    : 'bg-white text-[#1E1B18] hover:bg-[#ECFDF5]'
                }`}
              >
                {getDistanceLabel(limit)}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-black uppercase tracking-wide text-[#78716C]">
            {lang === 'zh' ? '特別條件' : 'Quick Toggles'}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onChange((prev) => ({ ...prev, bookingOnly: !prev.bookingOnly }))}
              className={`cct-pill px-3.5 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1.5 ${
                filters.bookingOnly
                  ? 'bg-[#10B981] text-white'
                  : 'bg-white text-[#1E1B18] hover:bg-[#ECFDF5]'
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{t.bookingToggle}</span>
            </button>

            <button
              type="button"
              onClick={() => onChange((prev) => ({ ...prev, risingOnly: !prev.risingOnly }))}
              className={`cct-pill px-3.5 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1.5 ${
                filters.risingOnly
                  ? 'bg-[#EF4444] text-white'
                  : 'bg-white text-[#1E1B18] hover:bg-[#FEF2F2]'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>{t.risingToggle}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
