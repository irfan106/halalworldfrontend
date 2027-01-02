// Where to eat and pray at each sight of a city guide.
import { nearest } from "./geo";
import { halalScore, isSuggestable } from "./places";

// Look close by first. If nothing is listed there, the closest ones further out
// help more than an empty space.
const FOOD_KM = 2.5;
const RIDE_FOOD_KM = 5;
export const FAR_FOOD_KM = 10;
export const PRAYER_KM = 50;

// Halal certification scores 100, so it is worth walking up to 1 km further for.
const KM_PER_POINT = 0.01;

const byScore = (a, b) => a.km - halalScore(a.place) * KM_PER_POINT - (b.km - halalScore(b.place) * KM_PER_POINT);

// Where to eat near a sight: [places, how they were found]. Somewhere we're sure
// of, a short ride away, comes before somewhere close that still needs a question.
// A restaurant comes back later in the day only when there is nothing else.
const findFood = (suitable, askFirst, used, { coords }) => {
  const fresh = ({ id }) => !used.has(id);
  const closest = (places, maxKm) => nearest(places, coords, { limit: 2, maxKm }).sort(byScore);
  const best = (places) => nearest(places, coords, { limit: 25, maxKm: FOOD_KM }).sort(byScore).slice(0, 2);
  const choices = [
    () => [best(suitable.filter(fresh)), "near"],
    () => [closest(suitable.filter(fresh), RIDE_FOOD_KM), "far"],
    () => [best(askFirst.filter(fresh)), "ask"],
    () => [best(suitable), "near"],
  ];
  for (const choose of choices) {
    const found = choose();
    if (found[0].length > 0) return found;
  }
  return [closest(suitable, FAR_FOOD_KM), "far"];
};

export const planStops = ({ sights }, restaurants, mosques) => {
  const suitable = restaurants.filter(isSuggestable);
  const askFirst = restaurants.filter((place) => !isSuggestable(place) && !["yes", "mixed"].includes(place.facts.pork));
  // Suggest each restaurant only once in a day, unless there is nothing else.
  const used = new Set();
  return sights.map((sight) => {
    const [food, how] = findFood(suitable, askFirst, used, sight);
    food.forEach(({ place }) => used.add(place.id));
    return { sight, food, how, mosque: nearest(mosques, sight.coords, { limit: 1, maxKm: PRAYER_KM })[0] };
  });
};
