import { useSyncExternalStore } from "react";
import { createStore } from "./createStore";
import { FILTERS, matchesFilters } from "./places";
import { t } from "./i18n";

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

export const THEMES = [
  ["device", t("Same as device")],
  ["light", t("Light")],
  ["dark", t("Dark")],
];
// public/index.html reads the same key before the page is drawn.
const theme = createStore("halalworld.theme", "device");
const darkDevice = window.matchMedia?.("(prefers-color-scheme: dark)");
const themeListeners = new Set();
let dark = false;

const applyTheme = () => {
  const choice = theme.get();
  dark = choice === "dark" || (choice !== "light" && Boolean(darkDevice?.matches));
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#121a16" : "#ffffff");
  themeListeners.forEach((listener) => listener());
};
applyTheme();
darkDevice?.addEventListener?.("change", applyTheme);

export const useTheme = theme.useValue;
export const setTheme = (choice) => {
  theme.set(choice);
  applyTheme();
};

const subscribeTheme = (listener) => {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
};
export const useIsDark = () => useSyncExternalStore(subscribeTheme, () => dark);

export const TEXT_SIZES = [
  ["100%", t("Standard")],
  ["112.5%", t("Large")],
  ["125%", t("Largest")],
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
