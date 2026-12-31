import {
  CalendarCheck,
  ExternalLink,
  Flame,
  Map as MapIcon,
  MapPin,
  Navigation,
  Radio,
  ThumbsUp,
} from 'lucide-react';
import { DISTRICT_LABELS, GENRE_LABELS, UI_COPY } from '../data/i18n';
import type { Language, Restaurant, UserLocation } from '../types/food';
import { formatDistance, formatWalkEstimate, getSpotAreaLabel } from '../utils/geo';
import { getGoogleMapsUrl, getOpenRiceUrl } from '../utils/links';
import { GenreFoodIcon } from './FoodIcons';

interface RestaurantCardProps {
  spot: Restaurant;
  lang: Language;
  isSelected: boolean;
  isPulsed: boolean;
  distanceKm?: number;
  userLocation: UserLocation | null;
  onSelect: (spot: Restaurant) => void;
  onShowOnMap: (spot: Restaurant) => void;
  onPulseSpot: (spot: Restaurant) => void;
}

export function RestaurantCard({
  spot,
  lang,
  isSelected,
  isPulsed,
  distanceKm,
  userLocation,
  onSelect,
  onShowOnMap,
  onPulseSpot,
}: RestaurantCardProps) {
  const t = UI_COPY[lang];
  const genreInfo = GENRE_LABELS[spot.genre];
  const walkEst = distanceKm !== undefined ? formatWalkEstimate(distanceKm, lang) : null;
  const loveScore = (spot.pulseCount30d ?? 0) + (spot.baselineGrowthScore ?? (spot.isRisingStar ? 35 : 15));

  return (
    <article
      onClick={() => onSelect(spot)}
      className={`cct-card p-4 flex flex-col justify-between gap-3 cursor-pointer transition-transform hover:-translate-y-0.5 ${
        isSelected ? 'ring-4 ring-[#EF4444] bg-[#FFFBEB]' : 'bg-white'
      }`}
    >
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-12 h-12 rounded-xl border-2 border-[#1E1B18] shrink-0 flex items-center justify-center ${genreInfo.bgClass}`}
            >
              <GenreFoodIcon genre={spot.genre} className="w-9 h-9" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-base leading-tight text-[#1E1B18] truncate">
                {spot.nameZh}
              </h3>
              <p className="text-xs font-bold text-[#57534E] truncate">{spot.nameEn}</p>
            </div>
          </div>
          <span className="text-xs font-black px-2 py-0.5 rounded-md border-2 border-[#1E1B18] bg-[#FFF8E7] shrink-0">
            {spot.priceTier}
          </span>
        </div>

        <div className="rounded-lg bg-[#FFF8E7] border-2 border-[#1E1B18]/80 px-2.5 py-2">
          <p className="text-xs font-black text-[#1E1B18] leading-snug">{spot.signatureDishZh}</p>
          <p className="text-[11px] font-semibold text-[#57534E] leading-snug mt-0.5">
            {spot.signatureDishEn}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-bold">
          {distanceKm !== undefined && (
            <span className="inline-flex items-center gap-1 bg-[#1E1B18] text-[#FACC15] border-2 border-[#1E1B18] rounded-md px-1.5 py-0.5 font-black">
              <Navigation className="w-3 h-3" />
              {formatDistance(distanceKm, lang)}
              {walkEst ? ` • ${walkEst}` : ''}
            </span>
          )}
          <span className="inline-flex items-center gap-0.5 bg-[#ECFDF5] border-2 border-[#1E1B18] rounded-md px-1.5 py-0.5">
            <MapPin className="w-3 h-3 text-[#10B981]" />
            {getSpotAreaLabel(spot, lang, DISTRICT_LABELS)}
          </span>
          <span className={`border-2 border-[#1E1B18] rounded-md px-1.5 py-0.5 ${genreInfo.bgClass}`}>
            {genreInfo[lang]}
          </span>
          {spot.isLiveNearby && (
            <span className="bg-[#DBEAFE] text-[#1D4ED8] border-2 border-[#1E1B18] rounded-md px-1.5 py-0.5 inline-flex items-center gap-0.5">
              <Radio className="w-3 h-3" />
              {t.liveNearbyTag}
            </span>
          )}
          {spot.isRisingStar && (
            <span
              title={lang === 'zh' ? spot.risingBadgeZh : spot.risingBadgeEn}
              className="bg-[#EF4444] text-white border-2 border-[#1E1B18] rounded-md px-1.5 py-0.5 inline-flex items-center gap-0.5"
            >
              <Flame className="w-3 h-3 text-[#FACC15]" />
              {t.risingStarBadge}
            </span>
          )}
          {spot.hasOpenRiceBooking && (
            <span className="bg-[#10B981] text-white border-2 border-[#1E1B18] rounded-md px-1.5 py-0.5 inline-flex items-center gap-0.5">
              <CalendarCheck className="w-3 h-3" />
              {t.bookingBadge}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t-2 border-dashed border-[#E7DEC8]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPulseSpot(spot);
              }}
              disabled={isPulsed}
              className={`inline-flex items-center gap-1 rounded-full border-2 border-[#1E1B18] px-2 py-0.5 text-[11px] font-black transition-colors ${
                isPulsed
                  ? 'bg-[#FEF3C7] text-[#B45309] cursor-default'
                  : 'bg-white hover:bg-[#FEF2F2] text-[#EF4444] cursor-pointer'
              }`}
              title={isPulsed ? t.pulsedBtn : t.pulseBtn}
            >
              <ThumbsUp className={`w-3 h-3 ${isPulsed ? 'fill-[#F59E0B]' : ''}`} />
              <span>{loveScore}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onShowOnMap(spot);
              }}
              className="text-xs font-black text-[#1E1B18] hover:text-[#10B981] inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <MapIcon className="w-3.5 h-3.5 text-[#10B981]" />
              <span>{t.showOnMapBtn}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={getGoogleMapsUrl(spot, userLocation)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-xs font-black text-[#059669] hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              Maps
              <ExternalLink className="w-3 h-3" />
            </a>
            <span className="text-[#D6D3D1]">•</span>
            <a
              href={getOpenRiceUrl(spot, lang)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-xs font-black text-[#EF4444] hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              OpenRice
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
