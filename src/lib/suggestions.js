import { countAreas, FILTERS, filterPlaces } from "./places";

// When nothing matches, find the smallest change that would bring results.
export const suggestChanges = (places, { query, area, filters }) => {
  const suggestions = [];

  if (area) {
    countAreas(filterPlaces(places, { query, filters }))
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .forEach(([name, count]) =>
        suggestions.push({ key: `area-${name}`, label: `${count} in ${name}`, changes: { area: name } })
      );
  }

  filters.forEach((key) => {
    const rest = filters.filter((item) => item !== key);
    const count = filterPlaces(places, { query, area, filters: rest }).length;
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

  if (query) {
    const count = filterPlaces(places, { area, filters }).length;
    if (count > 0) {
      suggestions.push({ key: "query", label: `${count} without “${query}”`, changes: { q: "" } });
    }
  }
  return suggestions;
};

export const describeSearch = ({ query, area, filters }, noun) => {
  const wanted = FILTERS.filter(({ key }) => filters.includes(key)).map(({ label }) => label.toLowerCase());
  return [
    `No ${noun}`,
    query && `for “${query}”`,
    wanted.length > 0 && `with ${wanted.join(", ")}`,
    area && `in ${area}`,
  ]
    .filter(Boolean)
    .join(" ");
};
