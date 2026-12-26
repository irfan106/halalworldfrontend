import { createStore } from "./createStore";
import { FILTERS, matchesFilters } from "./places";

// "My halal rules": filters that apply on every page and every visit.
const rules = createStore("halalworld.rules", []);

const known = (keys) => keys.filter((key) => FILTERS.some((filter) => filter.key === key));

export const useRules = () => known(rules.useValue());

export const toggleRule = (key) =>
  rules.set((current) =>
    current.includes(key) ? current.filter((item) => item !== key) : [...current, key]
  );

export const clearRules = () => rules.set([]);

export const describeRules = (keys) =>
  FILTERS.filter((filter) => keys.includes(filter.key))
    .map((filter) => filter.label.toLowerCase())
    .join(", ");

// Rules describe food, so mosques always pass.
export const followsRules = (place, keys) =>
  place.type !== "restaurants" || matchesFilters(place, keys);

export const TEXT_SIZES = [
  ["100%", "Standard"],
  ["112.5%", "Large"],
  ["125%", "Largest"],
];
const textSize = createStore("halalworld.textSize", "100%");

const applyTextSize = () => {
  const size = textSize.get();
  const isKnown = TEXT_SIZES.some(([value]) => value === size);
  document.documentElement.style.fontSize = isKnown ? size : "";
  document.documentElement.toggleAttribute("data-large-text", isKnown && size !== "100%");
};
applyTextSize();

export const useTextSize = textSize.useValue;
export const setTextSize = (size) => {
  textSize.set(size);
  applyTextSize();
};
