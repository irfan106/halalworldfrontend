// The pictures to show while a list is still loading: the kinds each country has, in
// the order they get once they are counted. Only so the page doesn't move when the
// list arrives. The real ones are always counted from the list itself.
const FOODS = {
  jp: ["ramen", "sushi", "japanese", "indian", "turkish", "arab", "asian", "vegan", "western", "cafe"],
  sk: ["sushi", "korean", "indian", "turkish", "arab", "vegan", "cafe"],
  cand: ["ramen", "sushi", "indian", "turkish", "arab", "asian", "western", "cafe"],
};

const PRAYER_PLACES = {
  jp: ["mosque", "shop", "airport", "hotel", "sight", "university", "other"],
  sk: ["mosque", "hotel", "university", "sight", "hospital", "restaurant", "airport", "shop", "other"],
};

const SHOPS = {
  jp: ["supermarket", "grocery", "spice"],
  cand: ["meat", "supermarket", "grocery", "produce", "deli"],
};

const pick = (kinds, keys = []) => keys.map((key) => kinds.find((kind) => kind.key === key)).filter(Boolean);

export const usualFoods = (kinds, country) => pick(kinds, FOODS[country]);
export const usualShops = (kinds, country) => pick(kinds, SHOPS[country]);
// Most prefectures in Japan only have mosques, so there's nothing to choose from.
export const usualPrayerPlaces = (kinds, country, area) =>
  area && country === "jp" ? [] : pick(kinds, PRAYER_PLACES[country]);
