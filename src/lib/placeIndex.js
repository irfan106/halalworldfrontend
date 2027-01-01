// A short form of every place in the three countries, in one file, for the
// search box. scripts/create-pages.js writes it when the site is built.
export const INDEX_FILE = "/places-index.json";

const TEXTS = ["localName", "area", "address", "localAddress", "description", "station"];
const FACT_KEYS = ["certified", "pork", "alcohol", "prayerRoom", "muslimMenu"];

export const toIndexRow = (place) => {
  const row = { id: place.id, type: place.type, country: place.country, name: place.name };
  TEXTS.forEach((key) => place[key] && (row[key] = place[key]));
  if (place.towns.length > 0) row.towns = place.towns;
  if (place.foods.length > 0) row.foods = place.foods;
  if (place.isWorship) row.isWorship = true;
  const facts = Object.fromEntries(Object.entries(place.facts).filter(([, value]) => value !== "unknown"));
  if (Object.keys(facts).length > 0) row.facts = facts;
  return row;
};

export const fromIndexRow = (row) => ({
  ...Object.fromEntries(TEXTS.map((key) => [key, ""])),
  towns: [],
  foods: [],
  ...row,
  facts: { ...Object.fromEntries(FACT_KEYS.map((key) => [key, "unknown"])), ...row.facts },
});
