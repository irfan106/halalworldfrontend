// The pages that exist for search engines in every language. The others are in
// English, or about one place, whose name and description nobody translated.
// They still open under /ar, but point to the English page.
import { findArea } from "./areas";
import { COUNTRIES } from "./countries";

export const hasLanguagePages = (path) => {
  const [section, country, slug, ...rest] = path.split("/").slice(1);
  if (["", "near", "qibla"].includes(section)) return country === undefined;
  if (!COUNTRIES[country] || rest.length > 0) return false;
  if (section === "shops") return slug === undefined;
  return ["restaurants", "mosques"].includes(section) && (slug === undefined || Boolean(findArea(country, slug)));
};
