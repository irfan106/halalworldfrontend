// A place in the format search engines read, from schema.org. Rules:
// https://developers.google.com/search/docs/appearance/structured-data/local-business
// It may only say what the page itself says. Coordinates are left out because
// Google asks for five decimals and ours have four.
import { DAY_NAMES, formatMinutes } from "./hours";
import { isMosque, placePath, shortAddress } from "./places";
import { SITE } from "./pageMeta";

const COUNTRY_CODES = { jp: "JP", sk: "KR", cand: "CA" };
const POSTCODES = { jp: /(?:^|[^\d-])(\d{3}-\d{4})(?![\d-])/, cand: /\b([A-Z]\d[A-Z] ?\d[A-Z]\d)\b/i };
const ALL_DAY = 1440;

const toAddress = (place) => {
  const text = place.address.normalize("NFKC").replace(/\u2212/g, "-");
  const [, postalCode] = text.match(POSTCODES[place.country] || /$^/) || [];
  return {
    "@type": "PostalAddress",
    streetAddress: place.address ? shortAddress(place) : undefined,
    addressRegion: place.area || undefined,
    postalCode,
    addressCountry: COUNTRY_CODES[place.country],
  };
};

const toTimes = ([open, close]) => {
  if (close - open >= ALL_DAY) return ["00:00", "23:59"];
  return [formatMinutes(open), formatMinutes(close)];
};

// Days with the same times are listed together. Midnight to midnight is
// Google's way to write a closed day.
export const toOpeningHours = (hours) => {
  const groups = new Map();
  hours.forEach((ranges, day) => {
    const times = ranges.length > 0 ? ranges.map(toTimes) : [["00:00", "00:00"]];
    times.forEach(([opens, closes]) => {
      const key = `${opens} ${closes}`;
      if (!groups.has(key)) groups.set(key, { "@type": "OpeningHoursSpecification", dayOfWeek: [], opens, closes });
      groups.get(key).dayOfWeek.push(DAY_NAMES[day]);
    });
  });
  return [...groups.values()];
};

const toType = (place) => {
  if (place.type === "restaurants") return "Restaurant";
  return isMosque(place) ? "Mosque" : "PlaceOfWorship";
};

// The room is the place to pray, not the whole mall or hotel around it.
const toName = (place) =>
  toType(place) === "PlaceOfWorship" && !/pray/i.test(place.name) ? `${place.name} prayer room` : place.name;

// Where a page sits on the site. Search results can show this in place of the
// address. crumbs: [[name, path], ...], ending with the page itself.
export const toBreadcrumbs = (crumbs, site = SITE) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map(([name, path], index) => ({ "@type": "ListItem", position: index + 1, name, item: site + path })),
});

// The name and logo search results show beside every page. Only for the home page.
export const describeSite = (site = SITE) => [
  { "@context": "https://schema.org", "@type": "WebSite", name: "Halal World", alternateName: "halal-world.co.in", url: `${site}/` },
  { "@context": "https://schema.org", "@type": "Organization", name: "Halal World", url: `${site}/`, logo: `${site}/logo512.png` },
];

export const toStructuredData = (place, site = SITE) => ({
  "@context": "https://schema.org",
  "@type": toType(place),
  name: toName(place),
  alternateName: place.localName || undefined,
  url: site + placePath(place),
  image: /^https:\/\//.test(place.image) ? place.image : undefined,
  address: toAddress(place),
  // Google needs the country code, so numbers without one stay out.
  telephone: /^\(?\+/.test(place.phone) ? place.phone : undefined,
  servesCuisine: place.facts.certified === "yes" ? "Halal" : undefined,
  openingHoursSpecification: place.hours ? toOpeningHours(place.hours) : undefined,
});
