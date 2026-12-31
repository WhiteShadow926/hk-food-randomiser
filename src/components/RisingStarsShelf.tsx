import { CalendarCheck, Cloud, Flame, MapPin, ThumbsUp } from 'lucide-react';
import { DISTRICT_LABELS, GENRE_LABELS, UI_COPY } from '../data/i18n';
import type { Language, Restaurant } from '../types/food';
import { GenreFoodIcon } from './FoodIcons';

interface RisingStarsShelfProps {
  lang: Language;
  risingSpots: Restaurant[];
  selectedSpotId: string | null;
  risingOnlyActive: boolean;
  cloudConnected: boolean;
  onSelectSpot: (spot: Restaurant) => void;
  onToggleRisingFilter: () => void;
}

export function RisingStarsShelf({
  lang,
  risingSpots,
  selectedSpotId,
  risingOnlyActive,
  cloudConnected,
  onSelectSpot,
  onToggleRisingFilter,
}: RisingStarsShelfProps) {
  const t = UI_COPY[lang];

  return (
    <section className="cct-card-lg bg-[#1E1B18] text-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg sm:text-xl font-black flex items-center gap-2 text-[#FACC15]">
              <Flame className="w-5 h-5 text-[#EF4444] fill-[#FACC15]" />
              <span>{t.risingShelfTitle}</span>
            </h2>
            <span
              className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border-2 border-white/25 inline-flex items-center gap-1 ${
                cloudConnected ? 'bg-[#10B981] text-white' : 'bg-[#44403C] text-[#FDE68A]'
              }`}
            >
              <Cloud className="w-3 h-3" />
              {cloudConnected ? t.cloudLiveBadge : t.localSeedBadge}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#D6D3D1] mt-0.5">
            {t.risingShelfSub}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleRisingFilter}
          className={`cct-pill px-3 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1.5 self-start sm:self-auto ${
            risingOnlyActive
              ? 'bg-[#EF4444] text-white border-white'
              : 'bg-[#FACC15] text-[#1E1B18]'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>{t.filterRisingQuickBtn}</span>
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar snap-x snap-mandatory">
        {risingSpots.map((spot) => {
          const isSelected = selectedSpotId === spot.id;
          const loveScore =
            (spot.pulseCount30d ?? 0) + (spot.baselineGrowthScore ?? (spot.isRisingStar ? 35 : 15));
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => onSelectSpot(spot)}
              className={`snap-start shrink-0 w-64 sm:w-68 text-left rounded-2xl border-[3px] p-3.5 transition-transform hover:-translate-y-0.5 cursor-pointer ${
                isSelected
                  ? 'bg-[#FFFBEB] border-[#FACC15] ring-2 ring-[#EF4444]'
                  : 'bg-[#FFF8E7] border-[#FACC15]/80'
              } text-[#1E1B18]`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl border-2 border-[#1E1B18] flex items-center justify-center shrink-0 ${GENRE_LABELS[spot.genre].bgClass}`}
                  >
                    <GenreFoodIcon genre={spot.genre} className="w-8 h-8" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-black text-sm leading-tight truncate">{spot.nameZh}</p>
                    <p className="text-[11px] font-bold text-[#57534E] truncate">{spot.nameEn}</p>
                  </div>
                </div>
                <span className="text-[11px] font-black px-1.5 py-0.5 rounded-md border-2 border-[#1E1B18] bg-white shrink-0">
                  {spot.priceTier}
                </span>
              </div>

              <p className="text-xs font-bold text-[#44403C] mt-2 line-clamp-1">
                {lang === 'zh' ? spot.signatureDishZh : spot.signatureDishEn}
              </p>

              <div className="mt-2.5 flex items-center gap-1.5 flex-wrap text-[10px] font-black">
                <span className="bg-[#EF4444] text-white border border-[#1E1B18] rounded-full px-2 py-0.5 inline-flex items-center gap-0.5">
                  <Flame className="w-3 h-3 text-[#FACC15]" />
                  {lang === 'zh'
                    ? spot.risingBadgeZh ?? t.risingStarBadge
                    : spot.risingBadgeEn ?? t.risingStarBadge}
                </span>
                <span className="bg-[#FACC15] text-[#1E1B18] border border-[#1E1B18] rounded-full px-2 py-0.5 inline-flex items-center gap-0.5">
                  <ThumbsUp className="w-2.5 h-2.5" />
                  {loveScore}
                </span>
                <span className="bg-[#ECFDF5] text-[#1E1B18] border border-[#1E1B18] rounded-full px-2 py-0.5 inline-flex items-center gap-0.5">
                  <MapPin className="w-3 h-3 text-[#10B981]" />
                  {DISTRICT_LABELS[spot.district][lang]}
                </span>
                {spot.hasOpenRiceBooking && (
                  <span className="bg-[#10B981] text-white border border-[#1E1B18] rounded-full px-1.5 py-0.5 inline-flex items-center">
                    <CalendarCheck className="w-3 h-3" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
