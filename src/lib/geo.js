import { useSyncExternalStore } from "react";

const toRadians = (degrees) => (degrees * Math.PI) / 180;

export const distanceKm = (a, b) => {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
};

// Streets are longer than a straight line, and people walk about 80 m a minute.
const walkMinutes = (km) => Math.max(1, Math.round((km * 1.3 * 1000) / 80));

// Some addresses are only known to the neighbourhood, so those never claim a
// walking time.
export const describeDistance = (km, isApproximate) => {
  if (isApproximate) return km < 1 ? "Within about 1 km" : `About ${Math.round(km)} km`;
  const minutes = walkMinutes(km);
  if (minutes <= 40) return `About ${minutes} min walk`;
  return `About ${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
};

export const nearest = (places, from, { limit = 3, maxKm = 10 } = {}) =>
  places
    .filter((place) => place.coords)
    .map((place) => ({ place, km: distanceKm(from, place.coords) }))
    .filter(({ km }) => km <= maxKm)
    .sort((a, b) => a.km - b.km)
    .slice(0, limit);

// The visitor's position lives in memory only. It is never stored or sent.
let position = { status: "idle", coords: null };
const listeners = new Set();
const setPosition = (next) => {
  position = next;
  listeners.forEach((listener) => listener());
};
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const usePosition = () => useSyncExternalStore(subscribe, () => position);

export const requestPosition = () => {
  if (!navigator.geolocation) {
    setPosition({ status: "unavailable", coords: null });
    return;
  }
  setPosition({ ...position, status: "asking" });
  navigator.geolocation.getCurrentPosition(
    ({ coords }) =>
      setPosition({ status: "ready", coords: { lat: coords.latitude, lng: coords.longitude } }),
    (error) =>
      setPosition({ status: error.code === error.PERMISSION_DENIED ? "denied" : "unavailable", coords: null }),
    { timeout: 10000, maximumAge: 300000 }
  );
};

export const POSITION_MESSAGES = {
  denied: "Location is blocked for this site. Allow it in your browser settings, then try again.",
  unavailable: "We couldn't find your location. Check that location is on, then try again.",
};
