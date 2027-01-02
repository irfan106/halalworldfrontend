// Turns raw API records into one consistent shape. The source data mixes
// phone numbers into website fields, uses "N/A" for blanks and has a few
// misspelled areas, so all of that is cleaned up here. It runs when the site is
// built, not on a visitor's phone.

import links from "../data/blocked-links.json";
import prefectures from "../data/prefectures.json";
import { findTowns } from "./areas";
import fixes from "../data/listing-fixes.json";
import { findFoods } from "./food";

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
