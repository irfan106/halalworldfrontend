// One search for everything on the site: cities, restaurants, places to pray,
// shops, airports, E-numbers and pages.
import { AIRPORTS } from "../data/airports";
import { CITIES } from "../data/cities";
import { GUIDES } from "../data/guides";
import { searchAdditives } from "./additives";
import { areaName, findTown, listPath } from "./areas";
import { COUNTRIES } from "./countries";
import { PAGES } from "./pageMeta";
import { filterPlaces, searchTexts } from "./places";
import { chooseQuery, normalize, toSearchText, toWords } from "./search";
import { filterShops, shopTexts } from "./shops";
import { t } from "./i18n";

// Words people use for a page that aren't in its title.
const PAGE_WORDS = {
  "/near": "near me nearby map closest",
  "/trip": "plan travel holiday",
  "/trip/route": "route train stops between cities shinkansen ktx",
  "/trip/ramadan": "ramadan ramzan suhoor sehri iftar fasting prayer times timetable",
  "/trip/airports": "airport airports prayer rooms terminal",
  "/trip/convenience-stores": "convenience store konbini 7-eleven seven eleven familymart lawson gs25 cu",
  "/trip/questions": "questions ask staff restaurant phrases sentences speak japanese korean language translate translation pork alcohol broth ramen lard",
  "/saved/trip-plan": "trip plan itinerary days schedule share",
  "/app": "app install download iphone android phone home screen offline internet wifi data",
  "/qibla": "qibla qiblah kiblat kaaba makkah mecca direction compass",
  "/travel-prayers": "traveller traveler travelling qasr qasar jama jam shorten shortened combine combined airplane plane flight musafir",
  "/prayer-calendar": "prayer times calendar ics download reminder salah ramadan",
  "/numbers": "ingredient ingredients label barcode scan photo e-number e-numbers additive additives",
  "/swaps": "swap swaps substitute substitutes substitution replacement alternative alternatives instead mirin sake wine rum vanilla gelatin gelatine agar lard bacon ham soy sauce cooking recipe",
  "/saved/shopping-list": "shopping list groceries products basket",
  "/saved": "saved favourites favorites bookmarks",
  "/contact": "contact email suggest report mistake",
  "/about": "about",
};

const PAGE_LINKS = [
  ...Object.entries(PAGE_WORDS).map(([to, words]) => ({ to, ...PAGES[to], words })),
  {
    to: "/mosques",
    title: t("Prayer times today"),
    description: t("Above every list of mosques, for the city you choose."),
    words: "prayer times salah salat namaz azan adhan fajr dhuhr asr maghrib isha",
  },
].map((page) => ({ ...page, text: toSearchText(`${page.title} ${page.words}`) }));

const E_NUMBER = /^(e|ins)?[\s-]*\d{3,4}[a-g]?$/;

const guideOf = ({ name, country }) => {
  const city = CITIES.find((item) => item.name === areaName(name) && item.country === country);
  return GUIDES.some(({ id }) => id === city?.id) ? city.id : "";
};

// Every area and town with the number of places in it.
const countCities = (places) => {
  const cities = new Map();
  places.forEach((place) =>
    new Set([place.area, ...place.towns].filter(Boolean)).forEach((name) => {
      const key = `${place.country} ${name}`;
      if (!cities.has(key)) cities.set(key, { key, name, country: place.country, restaurants: 0, mosques: 0 });
      cities.get(key)[place.type] += 1;
    })
  );
  return [...cities.values()].map((city) => {
    const town = findTown(city.country, city.name);
    return {
      ...city,
      title: areaName(city.name),
      where: town?.isDistrict ? `${town.area}, ${COUNTRIES[city.country].name}` : COUNTRIES[city.country].name,
      guide: guideOf(city),
      links: {
        restaurants: listPath("restaurants", city.country, city.name),
        mosques: listPath("mosques", city.country, city.name),
      },
    };
  });
};

export const buildCorpus = ({ places, shops, additives }) => ({
  places,
  shops,
  additives,
  cities: countCities(places),
  texts: [
    ...searchTexts(places),
    ...shopTexts(shops),
    ...additives.map(({ name, job = "" }) => toSearchText(`${name} ${job}`)),
    ...AIRPORTS.map(({ name }) => toSearchText(`${name} airport`)),
    ...PAGE_LINKS.map(({ text }) => text),
  ],
});

const hasAll = (text, words) => words.every((word) => text.includes(word));

const findCities = (cities, words) => {
  const query = words.join(" ");
  const rank = ({ title }) => {
    const name = toSearchText(title);
    if (name === query) return 0;
    return name.startsWith(words[0]) ? 1 : 2;
  };
  return cities
    .filter(({ name, country }) => {
      const title = toSearchText(name);
      const all = `${title} ${normalize(COUNTRIES[country].englishName)}`;
      return hasAll(all, words) && words.some((word) => title.includes(word));
    })
    .sort((a, b) => rank(a) - rank(b) || b.restaurants + b.mosques - (a.restaurants + a.mosques));
};

const inCountry = (list, country) => (country ? list.filter((item) => item.country === country) : list);

const ORDER = ["cities", "restaurants", "mosques", "shops", "airports", "additives", "pages"];
// "mosque tokyo" is about mosques, and "halal shop" about shops.
const TOPICS = [
  [/\b(qiblah?|kiblat|qasa?r|musafir|calendar)\b/, "pages"],
  [/\b(mosques?|masjid|prayer|musalla)\b/, "mosques"],
  [/\b(shops?|stores?|grocer\w*|butchers?|supermarkets?)\b/, "shops"],
  [/\bairports?\b/, "airports"],
];

// The groups that found something, the most likely one first.
const findGroups = (corpus, text, { country, filters }) => {
  const words = toWords(text);
  const isNumber = E_NUMBER.test(text);
  const ofType = (type) => inCountry(corpus.places, country).filter((place) => place.type === type);
  const found = isNumber
    ? {}
    : {
        cities: findCities(inCountry(corpus.cities, country), words),
        restaurants: filterPlaces(ofType("restaurants"), { query: text, filters }),
        mosques: filterPlaces(ofType("mosques"), { query: text, sort: "mosque" }),
        shops: filterShops(inCountry(corpus.shops, country), { query: text }),
        airports: inCountry(AIRPORTS, country).filter(({ name, code }) =>
          hasAll(toSearchText(`${name} ${code} airport prayer room`), words)
        ),
        pages: PAGE_LINKS.filter(({ text: pageText }) => hasAll(pageText, words)),
      };
  // One letter is in the name of nearly every additive.
  found.additives = text.length > 1 ? searchAdditives(corpus.additives, { query: text }) : [];
  if (isNumber) {
    // "120" also starts E1200, so the number itself comes first.
    const number = text.replace(/^(e|ins)?[\s-]*/, "");
    found.additives.sort((a, b) => (b.number === number) - (a.number === number));
  }
  const topic = TOPICS.find(([pattern]) => pattern.test(text))?.[1];
  return [...ORDER]
    .sort((a, b) => (b === topic) - (a === topic))
    .filter((key) => found[key]?.length > 0)
    .map((key) => ({ key, items: found[key] }));
};

const total = (groups) => groups.reduce((sum, { items }) => sum + items.length, 0);

export const searchAll = (corpus, query, { country = "", filters = [] } = {}) => {
  const options = { country, filters };
  const { search, corrected, suggestion } = chooseQuery(query, corpus.texts, (text) => total(findGroups(corpus, text, options)));
  const words = toWords(search);
  const groups = words.length > 0 ? findGroups(corpus, words.join(" "), options) : [];
  // Nothing has all the words, so say which ones do find something.
  const parts =
    groups.length === 0 && words.length > 1
      ? words.map((word) => ({ word, count: total(findGroups(corpus, word, options)) })).filter(({ count }) => count > 0)
      : [];
  return { corrected, suggestion, groups, parts, total: total(groups) };
};
