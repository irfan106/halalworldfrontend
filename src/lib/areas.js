// Prefectures and provinces have pages of their own: /restaurants/jp/kyoto
import prefectures from "../data/prefectures.json";

const AREAS = {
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

export const findArea = (country, slug) => (AREAS[country] || []).find((area) => toSlug(area) === slug) || "";

// People search for "Jeju" and "Gyeonggi", without the word for province.
export const areaName = (area) => area.replace(/-do$/, "");

// An area we don't know stays a filter, so it still works.
export const listPath = (type, country, area = "", params = "") => {
  const isKnown = Boolean(findArea(country, toSlug(area)));
  const search = new URLSearchParams(params);
  if (area && !isKnown) search.set("area", area);
  const text = search.toString();
  return `/${type}/${country}${isKnown ? `/${toSlug(area)}` : ""}${text ? `?${text}` : ""}`;
};
