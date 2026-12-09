/**
 * Haversine formula to compute great-circle distance between two lat/lng points.
 * Returns distance in kilometres.
 */
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371; // Earth's radius in km
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Format a distance in km for display.
 * Below 1 km shows metres; above shows km with 1 decimal.
 */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

// Keyless raster tile sources, tried in order. OSM first, then the OSM Germany mirror.
export const TILE_SOURCES: ((z: number, x: number, y: number) => string)[] = [
  (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`,
  (z, x, y) => `https://tile.openstreetmap.de/${z}/${x}/${y}.png`,
]

export function getOSMTile(lat: number, lng: number, zoom = 15, source = 0) {
  const n = Math.pow(2, zoom)
  const xf = ((lng + 180) / 360) * n
  const latRad = (lat * Math.PI) / 180
  const yf = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  const x = Math.floor(xf)
  const y = Math.floor(yf)
  const px = Math.round((xf - x) * 256)
  const py = Math.round((yf - y) * 256)

  // 2×2 grid of tiles so the point stays centered without upscaling
  const ox = px >= 128 ? 0 : -1
  const oy = py >= 128 ? 0 : -1
  const tileUrl = (tx: number, ty: number) =>
    TILE_SOURCES[Math.min(source, TILE_SOURCES.length - 1)](zoom, tx, ty)

  return {
    tiles: [
      { url: tileUrl(x + ox,     y + oy),     left: ox * 256,       top: oy * 256 },
      { url: tileUrl(x + ox + 1, y + oy),     left: (ox + 1) * 256, top: oy * 256 },
      { url: tileUrl(x + ox,     y + oy + 1), left: ox * 256,       top: (oy + 1) * 256 },
      { url: tileUrl(x + ox + 1, y + oy + 1), left: (ox + 1) * 256, top: (oy + 1) * 256 },
    ],
    px,
    py,
  }
}

export function directionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

function geolocationErrorMessage(err: GeolocationPositionError): string {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return 'Location permission denied. Enable it in your browser settings.';
    case err.POSITION_UNAVAILABLE:
      return 'Your location is unavailable right now.';
    case err.TIMEOUT:
      return 'Finding your location took too long.';
    default:
      return 'Could not get your location.';
  }
}

// Shared across pages so moving between Home and a masjid page
// doesn't trigger a second slow GPS lookup.
const CACHE_MS = 5 * 60 * 1000;
let cached: { coords: GeolocationCoordinates; at: number } | null = null;
let pending: Promise<GeolocationCoordinates> | null = null;

export function getCachedLocation(): GeolocationCoordinates | null {
  return cached && Date.now() - cached.at < CACHE_MS ? cached.coords : null;
}

/**
 * Get user geolocation as a promise.
 */
export function getUserLocation(): Promise<GeolocationCoordinates> {
  const hit = getCachedLocation();
  if (hit) return Promise.resolve(hit);
  if (pending) return pending;

  pending = new Promise<GeolocationCoordinates>((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Location is not supported by your browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        cached = { coords: pos.coords, at: Date.now() };
        resolve(pos.coords);
      },
      (err) => reject(new Error(geolocationErrorMessage(err))),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }).finally(() => {
    pending = null;
  });
  return pending;
}
