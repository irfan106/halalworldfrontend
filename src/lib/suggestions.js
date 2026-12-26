import { FOODS } from "./food";
import { countAreas, FILTERS, filterPlaces } from "./places";

const foodLabel = (food) => FOODS.find(({ key }) => key === food)?.label;

// When nothing matches, find the smallest change that would bring results.
export const suggestChanges = (places, { query, area, food, kind, filters }) => {
  const suggestions = [];

  if (area) {
    countAreas(filterPlaces(places, { query, food, kind, filters }))
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .forEach(([name, count]) =>
        suggestions.push({ key: `area-${name}`, label: `${count} in ${name}`, changes: { area: name } })
      );
  }

  filters.forEach((key) => {
    const rest = filters.filter((item) => item !== key);
    const count = filterPlaces(places, { query, area, food, kind, filters: rest }).length;
    if (count > 0) {
      const { label } = FILTERS.find((filter) => filter.key === key);
      suggestions.push({
        key: `filter-${key}`,
        label: `${count} without “${label}”`,
        changes: { only: rest.join(",") },
        removes: key,
      });
    }
  });

  if (food) {
    const count = filterPlaces(places, { query, area, filters }).length;
    if (count > 0) {
      suggestions.push({ key: "food", label: `${count} without “${foodLabel(food)}”`, changes: { food: "" } });
    }
  }

  if (kind) {
    const count = filterPlaces(places, { query, area, filters }).length;
    if (count > 0) {
      suggestions.push({ key: "kind", label: `${count} in any kind of place`, changes: { kind: "" } });
    }
  }

  if (query) {
    const count = filterPlaces(places, { area, food, kind, filters }).length;
    if (count > 0) {
      suggestions.push({ key: "query", label: `${count} without “${query}”`, changes: { q: "" } });
    }
  }
  return suggestions;
};

export const describeSearch = ({ query, area, food, filters }, noun) => {
  const wanted = FILTERS.filter(({ key }) => filters.includes(key)).map(({ label }) => label.toLowerCase());
  return [
    `No ${noun}`,
    food && `for ${foodLabel(food).toLowerCase()}`,
    query && `${food ? "and" : "for"} “${query}”`,
    wanted.length > 0 && `with ${wanted.join(", ")}`,
    area && `in ${area}`,
  ]
    .filter(Boolean)
    .join(" ");
};
