// Adds what the API doesn't hold: coordinates, local-language addresses and
// hours, from data/places-extra.json and data/placeDetails.js.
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
