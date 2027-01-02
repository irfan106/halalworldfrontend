// What is around one point: restaurants, places to pray and shops together.
import { CITIES } from "../data/cities";
import { distanceKm, nearest } from "./geo";
import { halalScore, isOpenNow, isSuggestable } from "./places";

// Further than this from every listing, a list of "closest" places only misleads.
export const FAR_KM = 100;

export const closestCity = (point) =>
  CITIES.reduce((best, city) => (distanceKm(point, city.coords) < distanceKm(point, best.coords) ? city : best));

// Restaurants show where to pray, and mosques show where to eat. The places are
// of the other kind than the one shown.
export const nearbyOther = (place, places) => {
  if (!place.coords) return [];
  if (place.type !== "mosques") return nearest(places, place.coords, { limit: 2, maxKm: 15 });
  return nearest(places.filter(isSuggestable), place.coords, { limit: 12, maxKm: 2 })
    .sort((a, b) => halalScore(b.place) - halalScore(a.place) || a.km - b.km)
    .slice(0, 3);
};

// "35.66,139.7" from the address bar.
export const readPoint = (text) => {
  const match = /^(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/.exec(text || "");
  if (!match) return null;
  const [lat, lng] = [Number(match[1]), Number(match[2])];
  return Math.abs(lat) <= 85 && Math.abs(lng) <= 180 ? { lat, lng } : null;
};

export const writePoint = ({ lat, lng }) => `${lat.toFixed(3)},${lng.toFixed(3)}`;

const toItem = (kind, item, coords) => ({ key: `${kind}-${item.id}`, kind, item, coords });

// Places without a known location can't be measured, so they are left out.
export const joinKinds = ({ restaurants = [], mosques = [], shops = [] }) => [
  ...restaurants.filter(({ coords }) => coords).map((place) => toItem("restaurants", place, place.coords)),
  ...mosques.filter(({ coords }) => coords).map((place) => toItem("mosques", place, place.coords)),
  ...shops.map((shop) => toItem("shops", shop, { lat: shop.lat, lng: shop.lng })),
];

// Few places to pray list their hours, so "open now" leaves them in.
export const sortByDistance = (items, from, { openNow = false } = {}, now) =>
  items
    .filter(({ kind, item }) => !openNow || kind === "mosques" || isOpenNow(item, now))
    .map((entry) => ({ ...entry, km: distanceKm(from, entry.coords) }))
    .sort((a, b) => a.km - b.km);

// The middle of a list of places, without letting one far away pull it there.
export const middleOf = (places) => {
  const points = places.map(({ coords, lat, lng }) => coords || (lat ? { lat, lng } : null)).filter(Boolean);
  if (points.length === 0) return null;
  const middle = (key) => points.map((point) => point[key]).sort((a, b) => a - b)[Math.floor(points.length / 2)];
  const center = { lat: middle("lat"), lng: middle("lng") };
  return points.reduce((best, point) => (distanceKm(center, point) < distanceKm(center, best) ? point : best));
};

// The map, showing one kind of place around the ones in a list.
export const mapPath = (kind, country, places, openNow) => {
  const params = new URLSearchParams({ show: kind });
  const middle = middleOf(places);
  if (middle) params.set("at", writePoint(middle));
  else params.set("city", CITIES.find((city) => city.country === country).id);
  if (openNow) params.set("open", "now");
  return `/near?${params}`;
};
