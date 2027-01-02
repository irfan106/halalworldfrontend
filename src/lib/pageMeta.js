// Titles and descriptions, shared by the site and by scripts/create-pages.js,
// so search engines read the same words before and after JavaScript runs.
import { plainNumber } from "./additives";
import { areaLabel, areaName, findTown } from "./areas";
import { COUNTRIES } from "./countries";
import { DAY_NAMES } from "./hours";
import { isMosque, shortAddress } from "./places";
import { prayerKind } from "./prayerPlaces";
import { LANGUAGE, t } from "./i18n";

export const SITE = "https://halal-world.co.in";

export const PAGES = {
  "/": {
    title: t("Halal World: halal food and prayer rooms in Japan, Korea and Canada"),
    description:
      t("Find halal restaurants, mosques and prayer rooms in Japan, South Korea and Canada, and check food labels for halal and haram additives."),
  },
  "/trip": {
    title: "Plan a halal trip to Japan, South Korea or Canada",
    description: "Work out meals and prayers before you leave: day guides, food along your route, airports and Ramadan times.",
  },
  "/trip/route": {
    title: "Halal food along your route",
    description: "See where to eat and pray at each main stop between two cities in Japan, South Korea and Canada.",
  },
  "/trip/ramadan": {
    title: "Ramadan times in Japan, South Korea and Canada",
    description: "Suhoor and iftar times by city, and which restaurants are open for them.",
  },
  "/trip/airports": {
    title: "Airport prayer rooms and halal food in Japan, Korea and Canada",
    description: "Which terminal, which floor, and what to eat before you fly. Narita, Haneda, Kansai, Incheon, Toronto and more.",
  },
  "/trip/convenience-stores": {
    title: "Halal food in convenience stores in Japan and South Korea",
    description: "The Japanese and Korean words to look for on food labels, and what to ask the shop.",
  },
  "/trip/questions": {
    title: "Halal questions to ask at a restaurant in Japanese and Korean",
    description: "Ask about pork, alcohol, broth and shared pans in Japanese or Korean. Play the question aloud or show it full screen, with answers to point at.",
  },
  "/app": {
    title: "Halal World on your phone, with or without internet",
    description: "Put Halal World on your iPhone or Android home screen in a few taps, and see what keeps working without internet on a trip.",
  },
  "/qibla": {
    title: t("Qibla direction and compass for Japan, Korea and Canada"),
    description: t("Which way to face for prayer in Japan, South Korea and Canada. Use your phone as a compass, or follow a plain direction on a laptop."),
  },
  "/travel-prayers": {
    title: "Praying while you travel: shortening and combining",
    description: "When prayers can be shortened or combined on a trip, by school: how far, how many days, and where each rule comes from.",
  },
  "/prayer-calendar": {
    title: "Prayer times for your calendar",
    description: "Download prayer times or Ramadan times for your trip as a calendar file, for cities in Japan, South Korea and Canada. No account needed.",
  },
  "/near": {
    title: t("Halal food, mosques and shops near me, on a map"),
    description: t("See the closest halal restaurants, places to pray and halal shops on one map, in Japan, South Korea and Canada."),
  },
  "/search": { title: t("Search"), description: "Search restaurants, mosques, shops, cities and E-numbers.", isPrivate: true },
  "/numbers": {
    title: "Halal barcode scanner and E-number checker",
    description: "Scan a barcode, photograph or paste a food label to see which additives are halal, doubtful or haram, or look up an E-number such as E471.",
  },
  "/swaps": {
    title: "Halal substitutes for mirin, wine, gelatin and pork",
    description: "What to cook with instead of mirin, sake, wine, rum, vanilla extract, gelatin, lard, bacon and ham, with amounts and where each swap comes from.",
  },
  "/about": {
    title: "About",
    description: "What Halal World lists, where the details come from, and what each label means.",
  },
  "/contact": {
    title: "Write to us",
    description: "Suggest a place, report a mistake or ask a question about Halal World.",
  },
  "/saved": { title: t("Saved places"), description: "The places you saved on this device.", isPrivate: true },
  "/saved/trip-plan": { title: "My trip plan", description: "Your saved places, day by day.", isPrivate: true },
  "/saved/shopping-list": { title: "Shopping list", description: "Products you checked, with their answers.", isPrivate: true },
  "/admin": { title: "Admin", description: "For the person who looks after Halal World.", isPrivate: true },
  "/saved/compare": { title: "Compare places", description: "Your saved places side by side.", isPrivate: true },
};

// Search results show about 60 letters, so a long title goes without our name.
const TITLE_LENGTH = 65;

export const fullTitle = (title) => {
  if (!title) return PAGES["/"].title;
  const withName = `${title} | Halal World`;
  return withName.length > TITLE_LENGTH ? title : withName;
};

// "Kyoto, Japan", "Nagoya, Japan" and "Asakusa, Tokyo"
export const placeIn = (country, area) => {
  const town = findTown(country, area);
  return [area && areaName(area), town?.isDistrict ? town.area : COUNTRIES[country].englishName].filter(Boolean).join(", ");
};

// The same in the visitor's language.
export const placeLabel = (country, area) => {
  if (!area) return COUNTRIES[country].name;
  const town = findTown(country, area);
  return t("{area}, {place}", { area: areaLabel(area), place: town?.isDistrict ? areaLabel(town.area) : COUNTRIES[country].name });
};

// The name people know best for where a place is: "Nagoya", not "Aichi".
const knownAs = ({ country, area, towns = [] }) => {
  const town = findTown(country, towns[0]);
  if (town?.isDistrict) return placeIn(country, town.name);
  return town?.name || (area ? areaName(area) : COUNTRIES[country].englishName);
};

export const listTitle = (type, country, area = "") => {
  const where = placeIn(country, area);
  if (type === "restaurants") return `Halal restaurants in ${where}`;
  if (type === "shops") return `Halal shops in ${where}`;
  return country === "cand" ? `Mosques in ${where}` : `Mosques and prayer rooms in ${where}`;
};

// The heading of a list, in the visitor's language.
export const listHeading = (type, country, area = "") => {
  if (LANGUAGE.code === "en") return listTitle(type, country, area);
  const place = placeLabel(country, area);
  if (type === "restaurants") return t("Halal restaurants in {place}", { place });
  if (type === "shops") return t("Halal shops in {place}", { place });
  return t("Mosques and prayer rooms in {place}", { place });
};

// The title of a list in search results. Most people search for "halal food in
// Nagano", and fewer for restaurants.
export const listPageTitle = (type, country, area = "") =>
  type === "restaurants"
    ? t("Halal food and restaurants in {place}", { place: placeLabel(country, area) })
    : listHeading(type, country, area);

const plural = (count, one, many) => `${count.toLocaleString("en")} ${count === 1 ? one : many}`;

// Other languages count with numbers after the words, because "2 restaurants"
// and "3 restaurants" need different words in Arabic.
export const describeListHere = (type, country, area, places) => {
  const place = placeLabel(country, area);
  const count = places.length;
  if (type === "shops") return t("Butchers, groceries and other shops selling halal food in {place}: {count}. With directions.", { place, count });
  if (type === "restaurants") {
    const certified = places.filter(({ facts }) => facts.certified === "yes").length;
    const noPork = places.filter(({ facts }) => facts.pork === "no").length;
    return t(
      "Restaurants in {place}: {count}. Halal certified: {certified}. No pork: {noPork}. See what each one serves, with addresses and directions.",
      { place, count, certified, noPork }
    );
  }
  const mosques = places.filter(isMosque).length;
  return t("Mosques in {place}: {mosques}. Prayer rooms: {rooms}. With prayer times, addresses and directions.", { place, mosques, rooms: count - mosques });
};

// "53 restaurants in Kyoto, Japan. 20 are halal certified and 31 serve no pork."
export const describeList = (type, country, area, places) => {
  const where = placeIn(country, area);
  if (type === "restaurants") {
    const certified = places.filter(({ facts }) => facts.certified === "yes").length;
    const noPork = places.filter(({ facts }) => facts.pork === "no").length;
    const facts = [
      certified && `${certified} ${certified === 1 ? "is" : "are"} halal certified`,
      noPork && `${noPork} ${noPork === 1 ? "serves" : "serve"} no pork`,
    ].filter(Boolean);
    return `${plural(places.length, "restaurant", "restaurants")} in ${where}. ${
      facts.length ? `${facts.join(" and ")}. ` : ""
    }See what each one serves, with addresses and directions.`;
  }
  const mosques = places.filter(isMosque).length;
  const rooms = places.length - mosques;
  const counts = [mosques && plural(mosques, "mosque (masjid)", "mosques (masjids)"), rooms && plural(rooms, "prayer room", "prayer rooms")];
  return `${counts.filter(Boolean).join(" and ")} in ${where}, with prayer times, addresses and directions.`;
};

export const describePlaceKind = (place) => {
  if (place.type === "restaurants") return place.facts.certified === "yes" ? "halal certified restaurant" : "restaurant";
  const { key, one } = prayerKind(place);
  return key === "other" ? "prayer room" : one;
};

// Short, because search results cut titles at about 60 letters.
export const placeTitle = (place) =>
  `${place.name}, ${describePlaceKind(place)} in ${knownAs(place)}`;

const joinWords = (words) => [words.slice(0, -1).join(", "), words[words.length - 1]].filter(Boolean).join(" and ");

const describeDays = ({ hours }) => {
  if (!hours) return "";
  const closed = [1, 2, 3, 4, 5, 6, 0].filter((day) => hours[day].length === 0).map((day) => `${DAY_NAMES[day]}s`);
  return closed.length > 0 ? `Closed on ${joinWords(closed)}.` : "Open every day.";
};

// For branches that share one description, and places without any: what is known
// about this one. "Mabrur is a restaurant at 574, Nakagyo Ward, Kyoto. ..."
export const describeBranch = (place) => {
  const { pork, alcohol, muslimMenu, prayerRoom } = place.facts;
  const without = [pork === "no" && "no pork", alcohol === "no" && "no alcohol"].filter(Boolean);
  const serves = [pork === "yes" && "pork", alcohol === "yes" && "alcohol"].filter(Boolean);
  const has = [muslimMenu === "yes" && "a Muslim menu", prayerRoom === "yes" && "a prayer room"].filter(Boolean);
  return [
    `${place.name} is a ${describePlaceKind(place)} ${place.address ? `at ${shortAddress(place)}` : `in ${placeIn(place.country, place.area)}`}.`,
    (without.length > 0 || serves.length > 0) && `It serves ${joinWords([...without, ...serves])}.`,
    has.length > 0 && `It has ${joinWords(has)}.`,
    describeDays(place),
  ]
    .filter(Boolean)
    .join(" ");
};

export const needsBranchText = (place) => place.type === "restaurants" && (!place.description || place.sharesText);

// People also search for "INS 471", the same number outside Europe.
export const additiveTitle = (additive) => {
  const { code, name } = additive;
  const short = name.split(" / ")[0];
  // "Alpha- / Beta-Carotene" has no first name of its own.
  const isName = short && !short.endsWith("-") && short.length <= 34;
  return `Is ${code} (INS ${plainNumber(additive)}) halal?${isName ? ` ${short}` : ""}`;
};

export const guideTitle = ({ title }) => `${title}: halal food and places to pray`;

export const ramadanPath = ({ id }) => `/trip/ramadan/${id}`;
export const ramadanTitle = (year, city) =>
  city ? `Ramadan ${year} in ${city.name}: suhoor and iftar times` : `Ramadan ${year} times in Japan, South Korea and Canada`;

export const airportTitle = ({ name }) => `${name} Airport prayer rooms and halal food`;
