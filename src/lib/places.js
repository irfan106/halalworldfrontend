// Searching, sorting and describing places.
import { isInArea } from "./areas";
import { describeOpening } from "./hours";
import { prayerKind } from "./prayerPlaces";
import { chooseQuery, toSearchText, toWords } from "./search";
import { t } from "./i18n";

// The address without what the page already says: the country and postcode.
export const shortAddress = ({ address, area }) =>
  address
    .normalize("NFKC")
    .replace(/\u2212/g, "-")
    .replace(/(〒\s*|\bhib|\b)\d{3}-\d{4}\b|Postal Code\s*:?|\b[A-Z]\d[A-Z] ?\d[A-Z]\d\b/gi, "")
    .replace(/\b(Japan|Canada)\b/gi, "")
    .replace(/\s+/g, " ")
    .replace(/( ?[,/])+(?= ?[,/]|$)/g, "")
    .replace(/ ,/g, ",")
    .replace(/^[\s,/]+|[\s,/:]+$/g, "") || area;

// How each fact reads for each value, and whether it needs attention.
export const FACTS = [
  { key: "certified", label: t("Halal certified"), yes: [t("Halal certified"), "good"], no: [t("Not certified"), "neutral"] },
  { key: "pork", label: t("Pork"), yes: [t("Serves pork"), "warn"], no: [t("No pork"), "good"] },
  { key: "alcohol", label: t("Alcohol"), yes: [t("Serves alcohol"), "warn"], no: [t("No alcohol"), "good"] },
  { key: "prayerRoom", label: t("Prayer room"), yes: [t("Prayer room"), "good"], no: [t("No prayer room"), "neutral"] },
  { key: "muslimMenu", label: t("Muslim menu"), yes: [t("Muslim menu"), "good"], no: [t("No Muslim menu"), "neutral"] },
];

export const FILTERS = [
  { key: "certified", label: t("Halal certified"), value: "yes" },
  { key: "pork", label: t("No pork"), value: "no" },
  { key: "alcohol", label: t("No alcohol"), value: "no" },
  { key: "prayerRoom", label: t("Prayer room"), value: "yes" },
  { key: "muslimMenu", label: t("Muslim menu"), value: "yes" },
];

export const matchesFilters = (place, keys) =>
  keys.every((key) => place.facts[key] === FILTERS.find((filter) => filter.key === key)?.value);

// Good enough to suggest without being asked: no pork, and either certified,
// alcohol-free or with a Muslim menu.
export const isSuggestable = ({ facts }) =>
  facts.pork !== "yes" &&
  facts.pork !== "mixed" &&
  (facts.certified === "yes" || facts.muslimMenu === "yes" || (facts.pork === "no" && facts.alcohol === "no"));

// The mosque list also holds prayer rooms in shops, hotels and restaurants.
export const isMosque = (place) => place.type === "mosques" && prayerKind(place).key === "mosque";

export const describeFact = (place, fact) => {
  const value = place.facts[fact.key];
  if (value === "mixed") return [t("Ask first, sources disagree"), "unknown"];
  return value === "unknown" ? [t("Not stated"), "unknown"] : fact[value];
};

// Certified places come first, then places that state no pork and no alcohol.
// Serving pork counts against a place more than not saying either way.
const FACT_SCORES = {
  certified: { yes: 100, no: 0 },
  pork: { yes: -50, no: 20 },
  alcohol: { yes: -10, no: 10 },
  prayerRoom: { yes: 2, no: 0 },
  muslimMenu: { yes: 4, no: 0 },
};

export const halalScore = ({ facts, station, image }) =>
  Object.entries(FACT_SCORES).reduce((total, [key, scores]) => total + (scores[facts[key]] || 0), 0) +
  (station ? 1 : 0) +
  (image ? 1 : 0);

// What people call a place when they search: "halal restaurant", "masjid".
const typeWords = (place) => {
  if (place.type === "restaurants") return "halal food restaurant";
  return isMosque(place) ? "mosque masjid prayer" : "prayer room musalla";
};

const texts = new WeakMap();
export const searchText = (place) => {
  if (!texts.has(place)) {
    const { name, localName, area, address, localAddress, station, description, foods = [] } = place;
    const parts = [name, localName, area, address, localAddress, station, description, ...foods.map(({ label }) => label)];
    texts.set(place, toSearchText([...parts, typeWords(place)].filter(Boolean).join(" \n ")));
  }
  return texts.get(place);
};

const lists = new WeakMap();
export const searchTexts = (places) => {
  if (!lists.has(places)) lists.set(places, places.map(searchText));
  return lists.get(places);
};

export const isOpenNow = (place, now) => Boolean(describeOpening(place, now)?.open);

export const filterPlaces = (
  places,
  { query = "", area = "", food = "", kind = "", filters = [], openNow = false, sort = "halal" },
  now
) => {
  const words = toWords(query);
  const matches = places.filter((place) => {
    if (area && !isInArea(place, area)) return false;
    if (food && !place.foods?.some(({ key }) => key === food)) return false;
    if (kind && prayerKind(place).key !== kind) return false;
    if (!matchesFilters(place, filters)) return false;
    if (words.length > 0 && !words.every((word) => searchText(place).includes(word))) return false;
    return !openNow || isOpenNow(place, now);
  });

  // While searching, a match in the name beats a match in the small print.
  const nameHit = (place) =>
    words.length > 0 && words.every((word) => toSearchText(place.name).includes(word)) ? 1 : 0;
  const compare = {
    halal: (a, b) => halalScore(b) - halalScore(a),
    mosque: (a, b) => isMosque(b) - isMosque(a) || a.name.localeCompare(b.name),
    name: (a, b) => a.name.localeCompare(b.name),
    area: (a, b) => a.area.localeCompare(b.area) || a.name.localeCompare(b.name),
  }[sort];
  return matches.sort((a, b) => nameHit(b) - nameHit(a) || compare(a, b));
};

// "shinjoku" finds nothing, so this searches for "shinjuku".
export const checkQuery = (places, query) =>
  chooseQuery(query, searchTexts(places), (text) => filterPlaces(places, { query: text }).length);

export const countAreas = (places) => {
  const counts = {};
  places.forEach(({ area }) => {
    if (area) counts[area] = (counts[area] || 0) + 1;
  });
  return Object.entries(counts).sort(([a], [b]) => a.localeCompare(b));
};

// Towns with enough places for a page of their own, by name.
const MIN_IN_TOWN = 3;
export const countTowns = (places) => {
  const counts = {};
  places.forEach(({ towns = [] }) =>
    towns.forEach((town) => {
      counts[town] = (counts[town] || 0) + 1;
    })
  );
  return Object.entries(counts)
    .filter(([, count]) => count >= MIN_IN_TOWN)
    .sort(([a], [b]) => a.localeCompare(b));
};

const mapQuery = (place) =>
  encodeURIComponent([place.name, place.address || place.area].filter(Boolean).join(", "));

export const directionsUrl = (place) =>
  `https://www.google.com/maps/search/?api=1&query=${mapQuery(place)}`;

export const mapEmbedUrl = (place) =>
  `https://www.google.com/maps?q=${mapQuery(place)}&output=embed`;

export const placePath = (place) =>
  `/${place.type}/${place.country}/${encodeURIComponent(place.id)}`;
