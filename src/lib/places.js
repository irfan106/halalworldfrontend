// Turns raw API records into one consistent shape. The source data mixes
// phone numbers into website fields, uses "N/A" for blanks and has a few
// misspelled areas, so all of that is cleaned up here.

import links from "../data/blocked-links.json";
import prefectures from "../data/prefectures.json";
import { findTowns, isInArea } from "./areas";
import fixes from "../data/listing-fixes.json";
import { findFoods } from "./food";
import { describeOpening } from "./hours";
import { prayerKind } from "./prayerPlaces";
import { chooseQuery, toSearchText, toWords } from "./search";
import { t } from "./i18n";

const AREA_FIXES = [
  [/인천/, "Incheon"],
  [/서울/, "Seoul"],
  [/대전/, "Daejeon"],
  [/^Geonggi-do$/, "Gyeonggi-do"],
];

// This host has stopped serving its photos, so skip the failing requests.
const DEAD_IMAGE_HOSTS = ["static.halalfoodinjapan.com"];

const clean = (value) => {
  const text = String(value ?? "").trim();
  return /^(n\/?a|null|undefined|-)?$/i.test(text) ? "" : text;
};

const cleanArea = (value) => {
  const text = clean(value);
  const fix = AREA_FIXES.find(([pattern]) => pattern.test(text));
  return fix ? fix[1] : text;
};

const PREFECTURE = new RegExp(`\\b(${prefectures.join("|")})\\b`, "g");

// Some places in Japan are filed under the wrong prefecture. When the address
// names one other prefecture and not the filed one, the address is right.
const toArea = (raw, country) => {
  const area = cleanArea(raw.prefecture);
  if (country !== "jp") return area;
  const named = new Set(clean(raw.location).match(PREFECTURE));
  return named.size === 1 && !named.has(area) ? [...named][0] : area;
};

const cleanDescription = (value) =>
  clean(value)
    .replace(/\s*Reviews$/, "")
    .replace(/^halal restaurants?$/i, "")
    .replace(/,(?=[^\s\d])/g, ", ")
    .trim();

// "Song Jung (송정)" -> ["Song Jung", "송정"]
const splitName = (value) => {
  const text = clean(value);
  const match = text.match(/^(.+?)\s*\(((?:[^()]*\()?[^()]*[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af].*)\)$/);
  return match ? [match[1], match[2]] : [text, ""];
};

// "KIRYU MASJID" -> "Kiryu Masjid", "MAsjid Kandatsu" -> "Masjid Kandatsu"
const tidyMosqueName = (name) => {
  const text = name.replace(/\s*\?{2,}/g, "").trim();
  const isShouting = /[A-Z]{2}.* /.test(text) && text === text.toUpperCase();
  return (isShouting ? text.toLowerCase().replace(/(^|[\s(-])(?!(?:and|of|the)\b)[a-z]/g, (l) => l.toUpperCase()) : text)
    .replace(/\b(m)(asjid|osque)\b/gi, (_, first, rest) => first.toUpperCase() + rest.toLowerCase())
    .replace(/^[a-z]/, (letter) => letter.toUpperCase());
};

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

// Some listed domains expired and now show gambling pages, or nothing at all.
const BLOCKED_HOSTS = new Set([...links.unsafe, ...links.gone]);

const toWebsite = (value) => {
  const text = clean(value);
  let url = "";
  if (/^https?:\/\/\S+$/i.test(text)) url = text;
  else if (/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(text) && /[a-z]/i.test(text)) {
    url = `https://${text}`;
  }
  const host = url.replace(/^https?:\/\//i, "").split(/[/?#:]/)[0].replace(/^www\./i, "").toLowerCase();
  if (BLOCKED_HOSTS.has(host)) return "";
  // A page that is gone: link to the front page if the site itself is still there.
  return links.pages[url.replace(/\/+$/, "")] ?? url;
};

// Fields can hold several numbers, split by slashes, commas or only spaces.
// Take the first one: add space-separated parts until it is long enough.
const toPhone = (value) => {
  const numbers = clean(value)
    .split(/[/,;]/)
    .map((part) => part.replace(/\([^)]*[a-z][^)]*\)?/gi, "").trim())
    .filter((part) => /^[\d\s()+-]+$/.test(part));
  for (const number of numbers) {
    let phone = "";
    for (const part of number.split(/\s+/)) {
      phone = `${phone} ${part}`.trim();
      if (phone.replace(/\D/g, "").length >= 10) break;
    }
    if (phone.replace(/\D/g, "").length >= 8) return phone;
  }
  return "";
};

const toFact = (value) => {
  const text = clean(value).toLowerCase();
  return text === "yes" || text === "no" ? text : "unknown";
};

const toSeats = (value) => {
  const match = clean(value).match(/^(\d+\+?)\s*(seats)?$/i);
  return match ? match[1] : "";
};

const toImage = (value) => {
  const url = clean(value);
  return /^https?:\/\//.test(url) &&
    !DEAD_IMAGE_HOSTS.some((host) => url.includes(host))
    ? url
    : "";
};

export const toPlace = (raw, type, country) => {
  const [listedName, localName] = splitName(raw.name);
  const name = type === "mosques" ? tidyMosqueName(listedName) : listedName;
  const link = type === "mosques" ? raw.officialPageLink : raw.officialPage;
  const website = toWebsite(link);
  // A few records carry the description of another restaurant.
  const description = cleanDescription(fixes.descriptions[raw._id] ?? raw.description);
  const area = toArea(raw, country);
  const address = clean(raw.location);
  return {
    id: raw._id,
    type,
    country,
    name,
    localName,
    area,
    towns: findTowns({ country, area, address }),
    address,
    description,
    foods: type === "restaurants" ? findFoods({ name, localName, description: [description, raw.cuisine].filter(Boolean).join(", ") }) : [],
    station: clean(raw.access),
    website,
    phone: toPhone(raw.contact) || (website ? "" : toPhone(link)),
    image: toImage(raw.imgUrl),
    seats: toSeats(raw.totalSeats),
    facts: {
      certified: toFact(raw.halalCertification),
      pork: toFact(raw.pork),
      alcohol: toFact(raw.alcohol),
      prayerRoom: toFact(raw.prayerRoom),
      muslimMenu: toFact(raw.muslimMenu),
    },
  };
};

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
