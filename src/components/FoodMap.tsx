import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { ChevronDown, ChevronUp, Map as MapIcon } from 'lucide-react';
import { DISTRICT_LABELS, GENRE_LABELS, UI_COPY } from '../data/i18n';
import type { Language, Restaurant, UserLocation } from '../types/food';
import { formatDistance, formatWalkEstimate, getSpotAreaLabel } from '../utils/geo';
import { getGoogleMapsUrl, getOpenRiceUrl } from '../utils/links';

interface FoodMapProps {
  lang: Language;
  restaurants: Restaurant[];
  selectedSpot: Restaurant | null;
  userLocation: UserLocation | null;
  distanceBySpotId: Record<string, number>;
  focusMapNonce: number;
  onSelectSpot: (spot: Restaurant) => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const HK_DEFAULT_CENTER: [number, number] = [22.308, 114.175];
const HK_DEFAULT_ZOOM = 12;

export function FoodMap({
  lang,
  restaurants,
  selectedSpot,
  userLocation,
  distanceBySpotId,
  focusMapNonce,
  onSelectSpot,
}: FoodMapProps) {
  const t = UI_COPY[lang];
  const [isOpen, setIsOpen] = useState(true);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const userMarkerRef = useRef<L.Marker | null>(null);
  const onSelectSpotRef = useRef(onSelectSpot);
  onSelectSpotRef.current = onSelectSpot;

  // Auto-expand map when user explicitly clicks "Show on Map" on a card
  useEffect(() => {
    if (focusMapNonce > 0) {
      setIsOpen(true);
    }
  }, [focusMapNonce]);

  // Initialize Leaflet map once when container is mounted
  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;
    if (mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: HK_DEFAULT_CENTER,
      zoom: HK_DEFAULT_ZOOM,
      scrollWheelZoom: true,
      touchZoom: true,
      doubleClickZoom: true,
      boxZoom: true,
      dragging: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      markersByIdRef.current.clear();
      userMarkerRef.current = null;
    };
  }, [isOpen]);

  // Render restaurant markers & popups whenever restaurants, language, selection, or distances change
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!isOpen || !map || !layer) return;

    layer.clearLayers();
    markersByIdRef.current.clear();

    for (const spot of restaurants) {
      const isSelected = selectedSpot?.id === spot.id;
      const genreInfo = GENRE_LABELS[spot.genre];
      const bg = isSelected ? '#EF4444' : genreInfo.hexColor;
      const size = isSelected ? 40 : 32;
      const borderColor = isSelected ? '#FACC15' : '#1E1B18';

      const iconHtml = `
        <div style="
          width:${size}px;
          height:${size}px;
          border-radius:12px;
          background:${bg};
          border:3px solid ${isSelected ? '#1E1B18' : borderColor};
          box-shadow:${isSelected ? '0 0 0 3px #FACC15, 3px 3px 0 #1E1B18' : '2.5px 2.5px 0 #1E1B18'};
          display:flex;
          align-items:center;
          justify-content:center;
          font-size:${isSelected ? '19px' : '15px'};
          position:relative;
          transform:${isSelected ? 'scale(1.08)' : 'scale(1)'};
        ">
          <span>${genreInfo.shortEmoji}</span>
          ${
            spot.isRisingStar
              ? '<span style="position:absolute;top:-5px;right:-5px;width:12px;height:12px;border-radius:9999px;background:#EF4444;border:2px solid #1E1B18;"></span>'
              : ''
          }
        </div>
      `;

      const marker = L.marker([spot.lat, spot.lng], {
        icon: L.divIcon({
          html: iconHtml,
          className: '',
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          popupAnchor: [0, -size / 2],
        }),
        zIndexOffset: isSelected ? 600 : spot.isRisingStar ? 200 : 0,
      });

      const distKm = distanceBySpotId[spot.id];
      const walkEst = distKm !== undefined ? formatWalkEstimate(distKm, lang) : null;
      const distBadgeHtml =
        distKm !== undefined
          ? `<div style="margin-top:6px;display:inline-flex;align-items:center;gap:4px;background:#ECFDF5;border:1.5px solid #1E1B18;border-radius:9999px;padding:2px 8px;font-size:11px;font-weight:800;color:#065F46;">
              📍 ${escapeHtml(formatDistance(distKm, lang))}${walkEst ? ` • ${escapeHtml(walkEst)}` : ''}
            </div>`
          : '';

      const googleUrl = escapeHtml(getGoogleMapsUrl(spot, userLocation));
      const openRiceUrl = escapeHtml(getOpenRiceUrl(spot, lang));
      const openRiceLabel = escapeHtml(
        spot.hasOpenRiceBooking ? t.openRiceBookBtn : t.openRiceBtn
      );
      const googleLabel = escapeHtml(t.googleMapsBtn);

      const popupHtml = `
        <div style="min-width:220px;max-width:260px;font-family:'Fredoka','Noto Sans HK',sans-serif;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
            <span style="background:${genreInfo.hexColor};border:1.5px solid #1E1B18;border-radius:6px;padding:1px 6px;font-size:10px;font-weight:800;">
              ${escapeHtml(genreInfo[lang])}
            </span>
            <span style="background:#FFFFFF;border:1.5px solid #1E1B18;border-radius:6px;padding:1px 6px;font-size:10px;font-weight:900;">
              HK${escapeHtml(spot.priceTier)}
            </span>
          </div>
          <div style="margin-top:6px;font-size:15px;font-weight:900;line-height:1.25;color:#1E1B18;">
            ${escapeHtml(spot.nameZh)}
          </div>
          <div style="font-size:11px;font-weight:700;color:#57534E;">
            ${escapeHtml(spot.nameEn)} • ${escapeHtml(getSpotAreaLabel(spot, lang, DISTRICT_LABELS))}
          </div>
          <div style="margin-top:6px;padding:6px 8px;border-radius:8px;background:#FFFFFF;border:1.5px solid #1E1B18;font-size:11px;font-weight:800;color:#1E1B18;">
            ${escapeHtml(spot.signatureDishZh)}
            <div style="font-size:10px;font-weight:600;color:#57534E;margin-top:2px;">
              ${escapeHtml(spot.signatureDishEn)}
            </div>
          </div>
          ${distBadgeHtml}
          <div style="margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <a href="${googleUrl}" target="_blank" rel="noopener noreferrer"
              style="display:inline-flex;align-items:center;justify-content:center;text-align:center;background:#10B981;color:#FFFFFF;border:2px solid #1E1B18;box-shadow:2px 2px 0 #1E1B18;border-radius:8px;padding:5px 6px;font-size:11px;font-weight:900;text-decoration:none;">
              🗺️ ${googleLabel}
            </a>
            <a href="${openRiceUrl}" target="_blank" rel="noopener noreferrer"
              style="display:inline-flex;align-items:center;justify-content:center;text-align:center;background:#FACC15;color:#1E1B18;border:2px solid #1E1B18;box-shadow:2px 2px 0 #1E1B18;border-radius:8px;padding:5px 6px;font-size:11px;font-weight:900;text-decoration:none;">
              🍚 ${openRiceLabel}
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { maxWidth: 280 });
      marker.on('click', () => {
        onSelectSpotRef.current(spot);
      });

      marker.addTo(layer);
      markersByIdRef.current.set(spot.id, marker);
    }
  }, [isOpen, restaurants, selectedSpot, lang, distanceBySpotId, userLocation, t]);

  // Render pulsing User GPS / Start Pin marker & pan to it when set
  useEffect(() => {
    const map = mapRef.current;
    if (!isOpen || !map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (!userLocation) return;

    const userLabel =
      userLocation.source === 'gps'
        ? t.youAreHereLabel
        : lang === 'zh'
          ? userLocation.labelZh ?? t.youAreHereLabel
          : userLocation.labelEn ?? t.youAreHereLabel;

    const userIcon = L.divIcon({
      html: `
        <div class="cct-user-pin" style="
          width:22px;
          height:22px;
          border-radius:9999px;
          background:#10B981;
          border:3px solid #FFFFFF;
          outline:2.5px solid #1E1B18;
        "></div>
      `,
      className: '',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });

    const marker = L.marker([userLocation.lat, userLocation.lng], {
      icon: userIcon,
      zIndexOffset: 900,
    })
      .bindPopup(
        `<div style="font-weight:900;font-size:12px;">📍 ${escapeHtml(userLabel)}</div>`
      )
      .addTo(map);

    userMarkerRef.current = marker;
  }, [isOpen, userLocation, lang, t.youAreHereLabel]);

  // Smoothly fly to userLocation only when coordinates change (so toggling language preserves manual zoom)
  useEffect(() => {
    const map = mapRef.current;
    if (!isOpen || !map || !userLocation) return;
    map.flyTo([userLocation.lat, userLocation.lng], 14, { duration: 0.7 });
  }, [isOpen, userLocation?.lat, userLocation?.lng]);

  // Smoothly fly to selectedSpot and open its popup
  useEffect(() => {
    const map = mapRef.current;
    if (!isOpen || !map || !selectedSpot) return;

    const marker = markersByIdRef.current.get(selectedSpot.id);
    if (marker) {
      map.flyTo([selectedSpot.lat, selectedSpot.lng], 15, { duration: 0.65 });
      const openTimer = window.setTimeout(() => {
        marker.openPopup();
      }, 300);
      return () => window.clearTimeout(openTimer);
    }
  }, [isOpen, selectedSpot, focusMapNonce]);

  return (
    <section id="food-map" className="cct-card-lg bg-white overflow-hidden relative isolate z-0 scroll-mt-24">
      <div className="bg-[#1E1B18] text-white px-4 sm:px-5 py-3 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5 flex-wrap">
          <MapIcon className="w-5 h-5 text-[#FACC15] shrink-0" />
          <h2 className="text-sm sm:text-base font-black text-white">{t.mapTitle}</h2>
          <span className="cct-badge bg-[#10B981] text-white text-xs font-black px-2.5 py-0.5 rounded-full">
            {t.mapPinsCount(restaurants.length)}
          </span>
          <span className="hidden sm:inline-block text-[11px] font-bold text-[#D6D3D1]">
            • {t.mapZoomHint}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="cct-pill bg-[#FACC15] text-[#1E1B18] text-xs font-black px-3 py-1 rounded-full inline-flex items-center gap-1"
        >
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span>{isOpen ? t.hideMapBtn : t.showMapBtn}</span>
        </button>
      </div>

      {isOpen && (
        <div className="relative">
          <div
            ref={mapContainerRef}
            className="w-full h-[360px] sm:h-[420px] bg-[#E7DEC8]"
            aria-label={t.mapTitle}
          />
        </div>
      )}
    </section>
  );
}
