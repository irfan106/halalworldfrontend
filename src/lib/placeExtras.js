// Adds what the API doesn't hold: coordinates, local-language addresses and
// hours, from data/places-extra.json and data/placeDetails.js.
import fixes from "../data/listing-fixes.json";
import { PLACE_DETAILS } from "../data/placeDetails";

export const addExtras = (place, { coords, hours, hoursFrom, local }) => {
  const point = coords[place.id];
  return {
    ...place,
    coords: point ? { lat: point[0], lng: point[1] } : null,
    isApproximate: Boolean(point?.[2]),
    hours: hours[place.id] || null,
    hoursUrl: hoursFrom[place.id] || "",
    localAddress: local[place.id] || "",
    ...PLACE_DETAILS[place.id],
  };
};

// Some restaurants are in the database twice, under slightly different names.
export const copyOf = (id) => fixes.copies[id];

// Says so in the description, or their own website does (listing-fixes.json).
export const isClosed = ({ id, description }) => id in fixes.closed || /permanently\s+closed/i.test(description);

const joinFacts = (one, other) =>
  Object.fromEntries(
    Object.entries(one).map(([key, value]) => {
      const second = other[key];
      if (value === "unknown" || value === second) return [key, second];
      // When two copies disagree, neither can be trusted.
      return [key, second === "unknown" ? value : "mixed"];
    })
  );

const joinPlaces = (one, other) => {
  const joined = { ...one, facts: joinFacts(one.facts, other.facts) };
  ["localName", "address", "description", "station", "website", "phone", "image", "seats", "localAddress", "certificate"].forEach(
    (key) => {
      joined[key] = one[key] || other[key];
    }
  );
  if (!one.hours) Object.assign(joined, { hours: other.hours, hoursUrl: other.hoursUrl, hoursSource: other.hoursSource });
  if (!one.coords) Object.assign(joined, { coords: other.coords, isApproximate: other.isApproximate });
  if (!one.foods?.length) joined.foods = other.foods;
  return joined;
};

// Joins the copies, sets closed places apart, and marks descriptions that
// several branches share.
export const tidyPlaces = (all) => {
  const byId = new Map(all.map((place) => [place.id, place]));
  all.forEach(({ id }) => {
    const kept = byId.get(copyOf(id));
    if (!kept) return;
    byId.set(kept.id, joinPlaces(kept, byId.get(id)));
    byId.delete(id);
  });
  const places = [];
  const closed = [];
  byId.forEach((place) => (isClosed(place) ? closed : places).push(place));

  const uses = {};
  places.forEach(({ description }) => {
    uses[description] = (uses[description] || 0) + 1;
  });
  return {
    places: places.map((place) => ({ ...place, sharesText: Boolean(place.description) && uses[place.description] > 1 })),
    closed,
  };
};
