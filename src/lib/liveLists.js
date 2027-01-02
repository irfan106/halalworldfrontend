// Puts a list together from the API's records, as scripts/create-pages.js does
// when the site is built. Only "npm start" uses this, so a change in a local
// database shows without building the site.
import { listAdditives } from "./additiveList";
import { API_URL } from "./api";
import { addExtras, fromOpenStreetMap, tidyPlaces } from "./placeExtras";
import { toPlace } from "./readPlace";

const FIELDS = {
  restaurants: "description access halalCertification pork alcohol prayerRoom muslimMenu officialPage imgUrl totalSeats",
  mosques: "contact officialPageLink",
};

const ask = async (query) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const { data, errors } = await response.json();
  const [rows] = Object.values(data || {});
  if (!rows?.length) throw new Error(errors?.[0]?.message || "The API sent an empty list");
  return rows.filter(Boolean);
};

const MORE = {
  jp: () => import("../data/places-japan.json"),
  sk: () => import("../data/places-korea.json"),
  cand: () => import("../data/places-canada.json"),
};

export const loadPlaces = async (type, country) => {
  const [rows, extras, more] = await Promise.all([
    ask(`{ ${type}(country: "${country}", limit: 10000, offset: 0) { _id name prefecture location ${FIELDS[type]} } }`),
    import("../data/places-extra.json"),
    MORE[country](),
  ]);
  return tidyPlaces([
    ...rows.map((row) => addExtras(toPlace(row, type, country), extras.default)),
    ...(more.default[type] || []).map((row) => fromOpenStreetMap(row, type, country)),
  ]);
};

export const loadAdditives = async () =>
  listAdditives(await ask("{ enumbers { _id Number Name HalalStatusFirst HalalStatusSecond Tag Type } }"));
