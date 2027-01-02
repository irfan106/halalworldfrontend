import { FOODS } from "./food";
import { countAreas, FILTERS, filterPlaces } from "./places";
import { LANGUAGE, t } from "./i18n";

const foodLabel = (food) => FOODS.find(({ key }) => key === food)?.label;

// When nothing matches, find the smallest change that would bring results.
export const suggestChanges = (places, { query, area, food, kind, filters, openNow = false }, now) => {
  const search = { query, area, food, kind, filters, openNow };
  const find = (changes) => filterPlaces(places, { ...search, ...changes }, now);
  const suggestions = [];
  const offer = (key, without, label, changes, more) => {
    const count = find(without).length;
    if (count > 0) suggestions.push({ key, label: `${count} ${label}`, changes, ...more });
  };

  if (area) {
    countAreas(find({ area: "" }))
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .forEach(([name, count]) =>
        suggestions.push({ key: `area-${name}`, label: t("{count} in {name}", { count, name }), changes: { area: name } })
      );
  }
  if (openNow) offer("open", { openNow: false }, t("at any time of day"), { open: "" });

  filters.forEach((key) => {
    const rest = filters.filter((item) => item !== key);
    const { label } = FILTERS.find((filter) => filter.key === key);
    offer(`filter-${key}`, { filters: rest }, t("without “{label}”", { label }), { only: rest.join(",") }, { removes: key });
  });

  if (food) offer("food", { food: "" }, t("without “{foodLabel}”", { foodLabel: t(foodLabel(food)) }), { food: "" });
  if (kind) offer("kind", { kind: "" }, t("in any kind of place"), { kind: "" });
  if (query) offer("query", { query: "" }, t("without “{query}”", { query }), { q: "" });
  return suggestions;
};

export const describeSearch = ({ query, area, food, filters, openNow }, noun) => {
  // Word order differs too much to build this sentence in every language.
  if (LANGUAGE.code !== "en") return t("Nothing found");
  const wanted = FILTERS.filter(({ key }) => filters.includes(key)).map(({ label }) => label.toLowerCase());
  return [
    `No ${noun}`,
    food && `for ${foodLabel(food).toLowerCase()}`,
    query && `${food ? "and" : "for"} “${query}”`,
    wanted.length > 0 && `with ${wanted.join(", ")}`,
    area && `in ${area}`,
    openNow && "that we know to be open now",
  ]
    .filter(Boolean)
    .join(" ");
};
