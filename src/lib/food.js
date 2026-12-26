// The API has no food type, so it is read from the restaurant's own name and
// description. Places that don't say stay without one.
// Each word pattern comes with the way it reads on a card: "Ramen in Tokyo".
export const FOODS = [
  { key: "ramen", label: "Ramen, noodles", words: [[/\bramen\b/, "Ramen"], [/\budon\b/, "Udon"], [/\bsoba\b/, "Soba"], [/\bnoodles?\b/, "Noodles"]] },
  { key: "sushi", label: "Sushi, seafood", words: [[/\bsushi\b/, "Sushi"], [/\b(seafood|sashimi)\b/, "Seafood"]] },
  {
    key: "japanese",
    label: "Japanese",
    words: [
      [/\b(wagyu|yakiniku|sukiyaki|shabu[- ]?shabu)\b/, "Japanese beef"],
      [/\btempura\b/, "Tempura"],
      [/\b(tonkatsu|okonomiyaki|takoyaki|kaiseki|izakaya|donburi|yakitori|washoku)\b/, "Japanese food"],
      [/\bjapanese[- ](food|cuisine|restaurants?|dish(es)?|style|meals?|cooking|sweets)\b/, "Japanese food"],
    ],
  },
  {
    key: "indian",
    label: "Indian, Pakistani",
    words: [
      [/\bpakistani?\b/, "Pakistani food"],
      [/\bnepal(i|ese)?\b/, "Nepali food"],
      [/\bbangla(deshi?)?\b/, "Bangladeshi food"],
      [/\b(indian?|punjabi?)\b/, "Indian food"],
      [/\bbir[iy]+ani\b/, "Biryani"],
      [/\bcurr(y|ies)\b/, "Curry"],
    ],
  },
  { key: "turkish", label: "Turkish, kebab", words: [[/\b(turkey|turkish)\b/, "Turkish food"], [/\bk[ae]b[ao]bs?\b/, "Kebab"]] },
  {
    key: "arab",
    label: "Middle Eastern",
    words: [
      [/\b(arab|arabic|arabian|syrian?|egypt(ian)?|moroccan?|morocco|tunisian?|leban(on|ese)|jordan(ian)?|yemeni?|israeli?|middle[- ]eastern)\b/, "Middle Eastern food"],
      [/\b(iran(ian)?|persian?)\b/, "Persian food"],
      [/\bafghan(i|istan)?\b/, "Afghan food"],
      [/\b(falafel|shawarma)s?\b/, "Falafel and shawarma"],
    ],
  },
  {
    key: "asian",
    label: "Southeast Asian",
    words: [
      [/\bmalay(sian?)?\b/, "Malaysian food"],
      [/\bindonesian?\b/, "Indonesian food"],
      [/\b(thai|thailand)\b/, "Thai food"],
      [/\b(singapore(an)?|vietnam(ese)?|hainan(ese)?)\b/, "Southeast Asian food"],
    ],
  },
  { key: "vegan", label: "Vegan, vegetarian", words: [[/\bvegans?\b/, "Vegan food"], [/\bvegetarians?\b/, "Vegetarian food"]] },
  { key: "western", label: "Burgers, pizza", words: [[/\b(ham)?burgers?\b/, "Burgers"], [/\bpizzas?\b/, "Pizza"], [/\bsteaks?\b/, "Steak"], [/\b(italian|pasta)\b/, "Italian food"]] },
  { key: "cafe", label: "Cafe, sweets", words: [[/\bcaf[eé]s?(?![\p{L}])/u, "Cafe"], [/\bcoffee\b/, "Coffee"], [/\bbaker(y|ies)\b/, "Bakery"], [/\b(sweets|desserts?|cakes?|ice[- ]cream)\b/, "Sweets"]] },
];

// A word in the name says more than one in the description, and earlier words
// say more than later ones. The first result is the main food.
export const findFoods = ({ name, description }) => {
  const title = String(name).toLowerCase();
  const text = `${title} \n ${String(description).toLowerCase()}`;
  return FOODS.map(({ key, words }) => {
    const hits = words
      .map(([pattern, label]) => ({ label, at: text.search(pattern) }))
      .filter(({ at }) => at >= 0)
      .sort((a, b) => a.at - b.at);
    return hits.length > 0 ? { key, label: hits[0].label, at: hits[0].at } : null;
  })
    .filter(Boolean)
    .sort((a, b) => a.at - b.at)
    .map(({ key, label }) => ({ key, label }));
};

export const countFoods = (places) =>
  FOODS.map(({ key, label }) => ({
    key,
    label,
    count: places.filter(({ foods }) => foods?.some((food) => food.key === key)).length,
  }));

// Someone looking for ramen should see the ramen, even where it isn't the main food.
export const showFoodFirst = (place, key) => ({
  ...place,
  foods: [...place.foods].sort((a, b) => (b.key === key) - (a.key === key)),
});
