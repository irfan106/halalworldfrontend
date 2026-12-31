// The API has no food type, so it is read from the restaurant's own name and
// description. Places that don't say stay without one.
// Each word pattern comes with the way it reads on a card: "Ramen in Tokyo".
export const FOODS = [
  { key: "ramen", label: "Ramen, noodles", words: [[/\bramen\b/, "Ramen"], [/\budon\b/, "Udon"], [/\bsoba\b/, "Soba"], [/\bnoodles?\b/, "Noodles"]] },
  { key: "sushi", label: "Sushi, seafood", words: [[/\b\w*sushi\b|초밥(?!상)/, "Sushi"], [/\b(seafood|sashimi)\b/, "Seafood"]] },
  {
    key: "japanese",
    label: "Japanese",
    words: [
      [/\b(wagyu|kobe beef|yakiniku|sukiyaki|shabu[- ]?shabu)\b/, "Japanese beef"],
      [/\btempura\b/, "Tempura"],
      [/\b(tonkatsu|okonomiyaki|takoyaki|kaiseki|izakaya|donburi|yakitori|washoku)\b/, "Japanese food"],
      [/\bjapanese[- ](food|cuisine|restaurants?|dish(es)?|style|meals?|cooking|sweets)\b/, "Japanese food"],
    ],
  },
  {
    key: "korean",
    label: "Korean",
    words: [
      [/\b\w*(dakgalbi|jjimdak|samgyetang|dakgangjeong|tongdak|otdak)\b|\bchicken (ribs|galbi)\b|닭갈비|찜닭|삼계탕|닭강정|통닭|옻닭/, "Korean chicken"],
      [/\b(bulgogi|yukhoe|so-?galbi)\b|\bbeef ribs\b|불고기|소갈비|쇠갈비|육회/, "Korean beef"],
      [/\b(gomtang|sulnongtang|seolleongtang)\b|곰탕|설렁탕/, "Beef soup"],
      [/\b(sundubu|dubu)\b|순두부/, "Soft tofu stew"],
      [/\bjangeo\w*\b|장어/, "Grilled eel"],
      [/\b(agujjim|haemultang|daegutang|bokguk|bokjip|jeonbok|nakji|kkotgejip|jaecheop|ganjanggejang|hoetjip|hoemaeul|saengseon\w*|jeukbo)\b|아구찜|해물탕|대구탕|복국|복집|복전문점|전복|낙지|꽃게|재첩|간장게장|횟집|생선|간고등어|굴국밥|굴사랑|황태|추어탕/, "Korean seafood"],
      [/\b(ori|duck)\b|오리/, "Duck"],
      [/\b(heotjesabap|ongsimi|babsang|patjuk|balwoo|bibimbap|kimbap|gimbap|naengmyeon|kalguksu)\b|헛제사밥|옹심이|밥상|팥죽|발우공양|비빔밥|김밥|냉면|칼국수|한식/, "Korean food"],
      [/\bkorean[- ](food|cuisine|restaurants?|dish(es)?|style|meals?|cooking|barbecue|bbq)\b/, "Korean food"],
    ],
  },
  {
    key: "indian",
    label: "Indian, Pakistani",
    words: [
      [/\bpakistani?\b/, "Pakistani food"],
      [/\bnepal(i|ese)?\b/, "Nepali food"],
      [/\bbangla(deshi?)?\b/, "Bangladeshi food"],
      [/\b(indian?|punjabi?|tandoori?|dhaba|bombay|delhi|taj ?mahal|namaste)\b|인도(?!네시아)|타지마할|봄베이|나마스테/, "Indian food"],
      [/\bbir[iy]+ani\b/, "Biryani"],
      [/\bcurr(y|ies)\b/, "Curry"],
    ],
  },
  { key: "turkish", label: "Turkish, kebab", words: [[/\b(turkey|turkish)\b/, "Turkish food"], [/\bk[ae]b[ao]bs?\b|케밥|케르반/, "Kebab"]] },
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
  { key: "vegan", label: "Vegan, vegetarian", words: [[/\bvegans?\b|\bloving ?hut\b/, "Vegan food"], [/\bvegetarians?\b/, "Vegetarian food"]] },
  { key: "western", label: "Burgers, pizza", words: [[/\b(ham)?burgers?\b/, "Burgers"], [/\bpizzas?\b/, "Pizza"], [/\bsteaks?\b/, "Steak"], [/\b(italian|pasta)\b/, "Italian food"]] },
  { key: "cafe", label: "Cafe, sweets", words: [[/\bcaf[eé]s?(?![\p{L}])/u, "Cafe"], [/\bcoffee\b/, "Coffee"], [/\bbaker(y|ies)\b/, "Bakery"], [/\b(sweets|desserts?|cakes?|ice[- ]cream)\b/, "Sweets"]] },
];

// A word in the name says more than one in the description, and earlier words
// say more than later ones. The first result is the main food.
export const findFoods = ({ name, localName = "", description }) => {
  const title = `${name} ${localName}`.toLowerCase();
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
