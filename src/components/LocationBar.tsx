import { ArrowUpDown, Crosshair, Loader2, MapPin, Navigation, Radio, X } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import type { Language, UserLocation } from '../types/food';
import { HK_HUB_PRESETS } from '../utils/geo';

interface LocationBarProps {
  lang: Language;
  userLocation: UserLocation | null;
  isLocating: boolean;
  isFetchingNearby: boolean;
  nearbyOsmCount: number;
  gpsNotice: string | null;
  sortByDistance: boolean;
  onLocateGps: () => void;
  onSelectPreset: (preset: { lat: number; lng: number; labelZh: string; labelEn: string }) => void;
  onClearLocation: () => void;
  onToggleSortByDistance: () => void;
}

export function LocationBar({
  lang,
  userLocation,
  isLocating,
  isFetchingNearby,
  nearbyOsmCount,
  gpsNotice,
  sortByDistance,
  onLocateGps,
  onSelectPreset,
  onClearLocation,
  onToggleSortByDistance,
}: LocationBarProps) {
  const t = UI_COPY[lang];

  return (
    <section className="cct-card bg-[#ECFDF5] p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-10 h-10 rounded-xl bg-[#10B981] border-[2.5px] border-[#1E1B18] shadow-[2px_2px_0px_#1E1B18] flex items-center justify-center shrink-0">
            <Navigation className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#1E1B18] leading-tight">
              {t.locationTitle}
            </h2>
            {userLocation ? (
              <div className="flex items-center gap-2 flex-wrap mt-0.5">
                <p className="text-xs font-bold text-[#047857] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {userLocation.source === 'gps'
                      ? `${t.liveGpsActive}${userLocation.labelZh ? ` (${lang === 'zh' ? userLocation.labelZh : userLocation.labelEn})` : ''}`
                      : `${t.presetPinPrefix}${lang === 'zh' ? userLocation.labelZh : userLocation.labelEn}`}
                  </span>
                </p>
                {isFetchingNearby ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#1D4ED8] bg-[#DBEAFE] border border-[#1E1B18] rounded-full px-2 py-0.5">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    {t.scanningNearby}
                  </span>
                ) : nearbyOsmCount > 0 ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#1D4ED8] bg-[#DBEAFE] border border-[#1E1B18] rounded-full px-2 py-0.5">
                    <Radio className="w-3 h-3" />
                    {t.nearbyLoadedMsg(nearbyOsmCount)}
                  </span>
                ) : null}
              </div>
            ) : (
              <p className="text-xs font-semibold text-[#57534E] mt-0.5">{t.presetHint}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onLocateGps}
            disabled={isLocating}
            className="cct-btn bg-[#10B981] hover:bg-[#059669] disabled:opacity-75 text-white font-black text-xs sm:text-sm px-4 py-2.5 inline-flex items-center gap-1.5"
          >
            {isLocating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Crosshair className="w-4 h-4" />
            )}
            <span>{isLocating ? t.locatingBtn : t.locateGpsBtn}</span>
          </button>

          {userLocation && (
            <>
              <button
                type="button"
                onClick={onToggleSortByDistance}
                className={`cct-pill px-3 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 ${
                  sortByDistance
                    ? 'bg-[#FACC15] text-[#1E1B18]'
                    : 'bg-white text-[#1E1B18] hover:bg-[#FFF8E7]'
                }`}
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>{sortByDistance ? t.sortNearestLabel : t.sortFeaturedLabel}</span>
              </button>

              <button
                type="button"
                onClick={onClearLocation}
                className="cct-pill bg-white hover:bg-[#FEF2F2] text-[#EF4444] px-2.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1"
                aria-label={t.clearPinBtn}
              >
                <X className="w-3.5 h-3.5" />
                <span>{t.clearPinBtn}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {gpsNotice && (
        <div className="rounded-xl bg-[#FFFBEB] border-2 border-[#1E1B18] px-3 py-2 text-xs font-bold text-[#92400E]">
          {gpsNotice}
        </div>
      )}

      <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
        <span className="text-[11px] font-black text-[#57534E] mr-1">{t.presetHint}</span>
        {HK_HUB_PRESETS.map((preset) => {
          const isActive =
            userLocation?.source === 'preset' && userLocation.labelZh === preset.labelZh;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onSelectPreset({
                  lat: preset.lat,
                  lng: preset.lng,
                  labelZh: preset.labelZh,
                  labelEn: preset.labelEn,
                })
              }
              className={`cct-pill px-2.5 py-1 rounded-full text-[11px] font-bold ${
                isActive
                  ? 'bg-[#1E1B18] text-[#FACC15]'
                  : 'bg-white text-[#1E1B18] hover:bg-[#FFF8E7]'
              }`}
            >
              📍 {lang === 'zh' ? preset.labelZh : preset.labelEn}
            </button>
          );
        })}
      </div>
    </section>
  );
}
