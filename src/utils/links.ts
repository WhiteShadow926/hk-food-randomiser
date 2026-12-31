import type { Language, Restaurant, UserLocation } from '../types/food';

export function getGoogleMapsUrl(
  spot: Restaurant,
  userLocation: UserLocation | null
): string {
  const destination = encodeURIComponent(`${spot.nameZh} ${spot.nameEn} Hong Kong`);
  const base = `https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=walking`;
  if (userLocation && userLocation.source === 'preset') {
    return `${base}&origin=${userLocation.lat},${userLocation.lng}`;
  }
  return base;
}

export function getOpenRiceUrl(spot: Restaurant, lang: Language): string {
  const locale = lang === 'en' ? 'en' : 'zh';
  return `https://www.openrice.com/${locale}/hongkong/restaurants?what=${encodeURIComponent(spot.nameZh)}`;
}
