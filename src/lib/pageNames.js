// Which page an address opens. Each page's code is a file of its own
// (src/pages.js), and scripts/create-pages.js writes its name into the HTML, so
// the browser asks for it straight away.
import { findArea } from "./areas";

const NAMES = [
  [/^\/$/, "home"],
  [/^\/(near|search|qibla|travel-prayers|prayer-calendar|swaps|about|contact|admin|app|saved)$/, (match) => match[1]],
  [/^\/shops(?:\/[^/]+)?$/, "shops"],
  // These two go on to the country viewed last.
  [/^\/(?:restaurants|mosques)$/, "list"],
  // An area shows a list, anything longer is one place.
  [/^\/(?:restaurants|mosques)\/([^/]+)(?:\/([^/]+))?$/, ([, country, slug]) => (!slug || findArea(country, slug) ? "list" : "place")],
  [/^\/numbers$/, "numbers"],
  [/^\/numbers\/[^/]+$/, "number"],
  [/^\/saved\/(compare|trip-plan|shopping-list)$/, (match) => match[1]],
  [/^\/trip$/, "trip"],
  [/^\/trip\/(route|convenience-stores|questions)$/, (match) => match[1]],
  [/^\/trip\/guides\/[^/]+$/, "guide"],
  [/^\/trip\/(ramadan|airports)(?:\/[^/]+)?$/, (match) => match[1]],
];

export const pageNameOf = (path) => {
  const address = path.length > 1 ? path.replace(/\/$/, "") : path;
  for (const [pattern, name] of NAMES) {
    const match = address.match(pattern);
    if (match) return typeof name === "string" ? name : name(match);
  }
  return "";
};
