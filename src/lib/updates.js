// Corrections from the admin page, laid over the listings when they are shown.
// Used by the site and by scripts/create-pages.js, so nothing here needs a browser.
import { findTowns } from "./areas";
import { findFoods } from "./food";
import { DATE_LANGUAGE, t } from "./i18n";
import { toPlace } from "./places";

export const NO_UPDATES = { changes: {}, confirmed: {} };

const FACT_KEYS = ["certified", "pork", "alcohol", "prayerRoom", "muslimMenu"];

const applyChange = (place, { set = {}, checkedOn, photos }) => {
  const { coords, hours, ...rest } = set;
  const texts = Object.fromEntries(Object.entries(rest).filter(([key]) => !FACT_KEYS.includes(key)));
  const facts = Object.fromEntries(Object.entries(rest).filter(([key]) => FACT_KEYS.includes(key)));
  const next = { ...place, ...texts, facts: { ...place.facts, ...facts } };
  if (coords) Object.assign(next, { coords: { lat: coords[0], lng: coords[1] }, isApproximate: false });
  if (hours) Object.assign(next, { hours, hoursUrl: "", hoursSource: "our own check" });
  if ("area" in texts || "address" in texts) next.towns = findTowns(next);
  if (place.type === "restaurants" && ("name" in texts || "description" in texts)) next.foods = findFoods(next);
  if (checkedOn) next.checkedOn = checkedOn;
  if (photos) next.photos = photos;
  return next;
};

const addedPlace = (id, { type, country, set }) => ({
  ...toPlace({ _id: id, name: set.name, prefecture: set.area, location: set.address }, type, country),
  coords: null,
  hours: null,
  localAddress: "",
  isWorship: type === "mosques",
});

// One place as it is now, or null when it was taken off the list.
export const updatePlace = (place, { changes, confirmed }) => {
  const change = changes[place.id];
  const confirmedOn = confirmed[place.id];
  if (!change && !confirmedOn) return place;
  if (change?.status === "hidden") return null;
  const next = change ? applyChange(place, change) : { ...place };
  if (confirmedOn) next.confirmedOn = confirmedOn;
  return next;
};

export const isMarkedClosed = ({ id }, { changes }) => changes[id]?.status === "closed";

export const applyUpdates = ({ places, closed }, updates, type, country) => {
  const { changes } = updates;
  const isOpenAgain = ({ id }) => changes[id]?.status === "open";
  const added = Object.entries(changes)
    .filter(([id, change]) => id.startsWith("add-") && change.type === type && change.country === country)
    .map(([id, change]) => addedPlace(id, change));
  const all = [...places, ...closed.filter(isOpenAgain), ...added].map((place) => updatePlace(place, updates)).filter(Boolean);
  return {
    places: all.filter((place) => !isMarkedClosed(place, updates)),
    closed: [...closed.filter((place) => !isOpenAgain(place)), ...all.filter((place) => isMarkedClosed(place, updates))],
  };
};

const monthOf = (date) => new Intl.DateTimeFormat(DATE_LANGUAGE, { month: "long", year: "numeric", timeZone: "UTC" }).format(date);
const dayOf = (day) =>
  new Intl.DateTimeFormat(DATE_LANGUAGE, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00Z`));

export const monthText = (day) => monthOf(new Date(`${day}T00:00Z`));

// When src/data/places-*.json were made.
const MAP_DAY = "2026-12-01";

// How sure a reader can be that the details still hold. The database's own ids
// start with the second the listing was made.
export const describeChecked = ({ id, checkedOn = "", confirmedOn = "" }) => {
  if (checkedOn && checkedOn >= confirmedOn) return { text: t("Last checked by us on {day}.", { day: dayOf(checkedOn) }), isRecent: true };
  if (confirmedOn) return { text: t("A visitor said this was right on {day}.", { day: dayOf(confirmedOn) }), isRecent: true };
  if (id.startsWith("osm-")) return { text: t("From OpenStreetMap in {month}. Nobody has confirmed it here yet.", { month: monthText(MAP_DAY) }) };
  if (/^[0-9a-f]{24}$/.test(id)) {
    return { text: t("On our list since {month}. Nobody has confirmed it here yet.", {
        month: monthOf(new Date(parseInt(id.slice(0, 8), 16) * 1000)),
      }) };
  }
  return { text: t("Nobody has confirmed this here yet.") };
};
