import { useEffect, useRef, useState } from 'react';
import {
  CalendarCheck,
  Dices,
  ExternalLink,
  Flame,
  MapPin,
  Sparkles,
  Utensils,
} from 'lucide-react';
import {
  GenreFoodIcon,
  MilkTeaIcon,
  PineappleBunIcon,
  SiuMaiIcon,
} from './components/FoodIcons';
import { DISTRICT_LABELS, GENRE_LABELS, UI_COPY } from './data/i18n';
import { MOCK_RESTAURANTS } from './data/mockRestaurants';
import type { Language, Restaurant } from './types/food';

export function App() {
  const [lang, setLang] = useState<Language>('zh');
  const [selected, setSelected] = useState<Restaurant | null>(null);
  const [previewSpot, setPreviewSpot] = useState<Restaurant>(MOCK_RESTAURANTS[0]);
  const [isSpinning, setIsSpinning] = useState(false);
  const spinTimerRef = useRef<number | null>(null);

  const t = UI_COPY[lang];

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearInterval(spinTimerRef.current);
      }
    };
  }, []);

  const handleQuickSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);

    let ticks = 0;
    const totalTicks = 9;
    let lastIndex = -1;

    spinTimerRef.current = window.setInterval(() => {
      ticks += 1;
      let nextIndex = Math.floor(Math.random() * MOCK_RESTAURANTS.length);
      if (nextIndex === lastIndex) {
        nextIndex = (nextIndex + 1) % MOCK_RESTAURANTS.length;
      }
      lastIndex = nextIndex;
      const candidate = MOCK_RESTAURANTS[nextIndex];
      setPreviewSpot(candidate);

      if (ticks >= totalTicks) {
        if (spinTimerRef.current !== null) {
          window.clearInterval(spinTimerRef.current);
          spinTimerRef.current = null;
        }
        setSelected(candidate);
        setIsSpinning(false);
      }
    }, 70);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Classic Cha Chaan Teng Mosaic Tile Strip */}
      <div className="cct-tile-strip h-5 w-full" aria-hidden="true" />

      {/* Top Navigation Header */}
      <header className="sticky top-0 z-20 bg-[#FFF8E7]/95 backdrop-blur-sm border-b-[3px] border-[#1E1B18]">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FACC15] border-[3px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] flex items-center justify-center shrink-0">
              <PineappleBunIcon className="w-9 h-9" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-none">
                  {t.brandMain}
                </h1>
                <span className="cct-badge hidden sm:inline-block bg-[#10B981] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {t.phasePill}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#57534E]">{t.brandSub}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'zh' ? 'en' : 'zh'))}
            className="cct-btn bg-[#FACC15] hover:bg-[#FDE047] px-3.5 py-2 font-black text-sm sm:text-base flex items-center gap-1.5 shrink-0"
            aria-label="Toggle language between Traditional Chinese and English"
          >
            <span className={lang === 'zh' ? 'underline decoration-2 underline-offset-2' : 'opacity-50'}>
              繁
            </span>
            <span className="opacity-40">/</span>
            <span className={lang === 'en' ? 'underline decoration-2 underline-offset-2' : 'opacity-50'}>
              EN
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8 space-y-8">
        {/* Hero Quick-Randomiser Machine Card */}
        <section className="cct-card-lg bg-[#FFFBEB] overflow-hidden">
          <div className="bg-[#EF4444] text-white border-b-[3px] border-[#1E1B18] px-5 py-2.5 flex items-center justify-between gap-2">
            <span className="font-black text-xs sm:text-sm tracking-wide uppercase flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#FACC15]" />
              {t.heroTag}
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-3 h-3 rounded-full bg-[#FACC15] border-2 border-[#1E1B18]" />
              <span className="w-3 h-3 rounded-full bg-[#10B981] border-2 border-[#1E1B18]" />
              <span className="w-3 h-3 rounded-full bg-white border-2 border-[#1E1B18]" />
            </div>
          </div>

          <div className="p-5 sm:p-8 grid md:grid-cols-[1.15fr_1fr] gap-6 items-center">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <PineappleBunIcon className="w-10 h-10" />
                <SiuMaiIcon className="w-10 h-10" />
                <MilkTeaIcon className="w-10 h-10" />
              </div>

              <h2 className="text-2xl sm:text-4xl font-black leading-tight text-[#1E1B18]">
                {t.heroTitle}
              </h2>
              <p className="text-sm sm:text-base font-medium text-[#44403C]">
                {t.heroSubtitle}
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleQuickSpin}
                  disabled={isSpinning}
                  className="cct-btn w-full sm:w-auto bg-[#EF4444] hover:bg-[#DC2626] disabled:opacity-80 text-white font-black text-lg sm:text-xl px-6 py-4 flex items-center justify-center gap-2.5"
                >
                  <Dices className={`w-6 h-6 ${isSpinning ? 'animate-spin' : ''}`} />
                  <span>
                    {isSpinning
                      ? t.spinningButton
                      : selected
                        ? t.rerollButton
                        : t.spinButton}
                  </span>
                </button>
              </div>
            </div>

            {/* Winner / Slot Display Window */}
            <div className="cct-card bg-white p-4 sm:p-5 relative">
              {isSpinning ? (
                <div className="py-8 flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-20 h-20 rounded-2xl bg-[#FEF3C7] border-[3px] border-[#1E1B18] flex items-center justify-center animate-bounce">
                    <GenreFoodIcon genre={previewSpot.genre} className="w-14 h-14" />
                  </div>
                  <div>
                    <p className="text-xl font-black text-[#1E1B18]">{previewSpot.nameZh}</p>
                    <p className="text-sm font-bold text-[#57534E]">{previewSpot.nameEn}</p>
                  </div>
                </div>
              ) : selected ? (
                <div key={selected.id} className="space-y-3 animate-pop-bounce">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="cct-badge bg-[#FACC15] text-[#1E1B18] text-xs font-black px-2.5 py-0.5 rounded-full">
                      ★ {t.todaysPick}
                    </span>
                    <span className="text-xs font-black px-2.5 py-0.5 rounded-full border-2 border-[#1E1B18] bg-[#FFF8E7]">
                      HK{selected.priceTier}
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div
                      className={`w-16 h-16 rounded-2xl border-[3px] border-[#1E1B18] shrink-0 flex items-center justify-center ${GENRE_LABELS[selected.genre].bgClass}`}
                    >
                      <GenreFoodIcon genre={selected.genre} className="w-12 h-12" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xl font-black leading-snug text-[#1E1B18]">
                        {selected.nameZh}
                      </h3>
                      <p className="text-sm font-bold text-[#57534E]">{selected.nameEn}</p>
                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap text-xs font-bold">
                        <span className="inline-flex items-center gap-1 bg-[#ECFDF5] border-2 border-[#1E1B18] rounded-md px-2 py-0.5">
                          <MapPin className="w-3.5 h-3.5 text-[#10B981]" />
                          {DISTRICT_LABELS[selected.district][lang]}
                        </span>
                        <span
                          className={`inline-flex items-center border-2 border-[#1E1B18] rounded-md px-2 py-0.5 ${GENRE_LABELS[selected.genre].bgClass}`}
                        >
                          {GENRE_LABELS[selected.genre][lang]}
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
                      {selected.signatureDishZh}
                    </p>
                    <p className="text-xs font-semibold text-[#57534E]">
                      {selected.signatureDishEn}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {selected.isRisingStar && (
                      <span className="cct-badge bg-[#EF4444] text-white text-xs font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-[#FACC15]" />
                        {t.risingStarBadge}
                      </span>
                    )}
                    {selected.hasOpenRiceBooking && (
                      <span className="cct-badge bg-[#10B981] text-white text-xs font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                        <CalendarCheck className="w-3.5 h-3.5" />
                        {t.bookingBadge}
                      </span>
                    )}
                  </div>

                  <a
                    href={selected.openRiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cct-btn w-full bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1B18] font-black text-sm py-2.5 px-4 flex items-center justify-center gap-1.5"
                  >
                    <span>{t.openRiceBtn}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              ) : (
                <div className="py-8 flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-20 h-20 rounded-2xl bg-[#FACC15] border-[3px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] flex items-center justify-center">
                    <PineappleBunIcon className="w-14 h-14" />
                  </div>
                  <p className="font-bold text-sm sm:text-base text-[#44403C] max-w-xs">
                    {t.emptyPrompt}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Starter Hong Kong Foodie Grid */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[#1E1B18]">{t.gridTitle}</h2>
              <p className="text-sm font-medium text-[#57534E]">{t.gridSubtitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {MOCK_RESTAURANTS.map((spot) => {
              const isSelected = selected?.id === spot.id;
              return (
                <article
                  key={spot.id}
                  onClick={() => setSelected(spot)}
                  className={`cct-card p-4 flex flex-col justify-between gap-3 cursor-pointer transition-transform hover:-translate-y-0.5 ${
                    isSelected ? 'ring-4 ring-[#EF4444] bg-[#FFFBEB]' : 'bg-white'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-12 h-12 rounded-xl border-2 border-[#1E1B18] shrink-0 flex items-center justify-center ${GENRE_LABELS[spot.genre].bgClass}`}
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
                      <p className="text-xs font-black text-[#1E1B18] leading-snug">
                        {spot.signatureDishZh}
                      </p>
                      <p className="text-[11px] font-semibold text-[#57534E] leading-snug mt-0.5">
                        {spot.signatureDishEn}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-bold">
                      <span className="inline-flex items-center gap-0.5 bg-[#ECFDF5] border-2 border-[#1E1B18] rounded-md px-1.5 py-0.5">
                        <MapPin className="w-3 h-3 text-[#10B981]" />
                        {DISTRICT_LABELS[spot.district][lang]}
                      </span>
                      <span
                        className={`border-2 border-[#1E1B18] rounded-md px-1.5 py-0.5 ${GENRE_LABELS[spot.genre].bgClass}`}
                      >
                        {GENRE_LABELS[spot.genre][lang]}
                      </span>
                      {spot.isRisingStar && (
                        <span className="bg-[#EF4444] text-white border-2 border-[#1E1B18] rounded-md px-1.5 py-0.5 inline-flex items-center gap-0.5">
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

                    <div className="flex items-center justify-between pt-1 border-t-2 border-dashed border-[#E7DEC8]">
                      <span className="text-[11px] font-bold text-[#78716C]">
                        {lang === 'zh' ? spot.vibeTagZh : spot.vibeTagEn}
                      </span>
                      <a
                        href={spot.openRiceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-black text-[#EF4444] hover:underline inline-flex items-center gap-1"
                      >
                        OpenRice
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t-[3px] border-[#1E1B18] bg-[#FFFBEB] py-4 px-4 text-center text-xs sm:text-sm font-bold text-[#57534E]">
        {t.footerNote}
      </footer>
    </div>
  );
}

export default App;
