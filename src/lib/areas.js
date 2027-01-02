// Prefectures, provinces and larger towns have pages of their own:
// /restaurants/jp/kyoto and /restaurants/jp/nagoya
import prefectures from "../data/prefectures.json";
import { TOWNS } from "../data/towns";
import { t } from "./i18n";

export const AREAS = {
  jp: prefectures,
  sk: [
    "Busan", "Chungcheongbuk-do", "Chungcheongnam-do", "Daegu", "Daejeon", "Gangwon-do", "Gwangju", "Gyeonggi-do",
    "Gyeongsangbuk-do", "Gyeongsangnam-do", "Incheon", "Jeju-do", "Jeollabuk-do", "Jeollanam-do", "Sejong", "Seoul", "Ulsan",
  ],
  cand: [
    "Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador", "Northwest Territories",
    "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan", "Yukon",
  ],
};

const toSlug = (area) => area.toLowerCase().replace(/\s+/g, "-");

export const findTown = (country, name) => (TOWNS[country] || []).find((town) => town.name === name);

// An area or a town, from its address on this site.
export const findArea = (country, slug) =>
  [...(AREAS[country] || []), ...(TOWNS[country] || []).map(({ name }) => name)].find((area) => toSlug(area) === slug) || "";

// The towns an address is in. A district is listed before the city it is in.
export const findTowns = ({ country, area, address }) =>
  (TOWNS[country] || []).filter((town) => town.area === area && town.pattern.test(address)).map(({ name }) => name);

export const isInArea = (place, area) => place.area === area || Boolean(place.towns?.includes(area));

// People search for "Jeju" and "Gyeonggi", without the word for province.
export const areaName = (area) => area.replace(/-do$/, "");

// The same name as people write it in the visitor's language.
export const areaLabel = (area) => t(areaName(area));

// An area we don't know stays a filter, so it still works.
export const listPath = (type, country, area = "", params = "") => {
  const isKnown = Boolean(findArea(country, toSlug(area)));
  const search = new URLSearchParams(params);
  if (area && !isKnown) search.set("area", area);
  const text = search.toString();
  return `/${type}/${country}${isKnown ? `/${toSlug(area)}` : ""}${text ? `?${text}` : ""}`;
};
