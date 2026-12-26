import { nearest } from "./geo";
import { isSuggestable } from "./places";

// Restaurants inside an airport, and the closest ones outside it.
export const airportFood = (airport, restaurants) => {
  const suitable = restaurants.filter(isSuggestable);
  const isInside = (place) => airport.match.test(`${place.name} ${place.address}`);
  return {
    inside: suitable.filter(isInside),
    nearby: nearest(suitable.filter((place) => !isInside(place)), airport.coords, { limit: 4, maxKm: 10 }),
  };
};
