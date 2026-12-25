import { useSyncExternalStore } from "react";
import { readJson, writeJson } from "./storage";

const KEY = "halalworld.saved";
const listeners = new Set();
const load = () => {
  const value = readJson(KEY, []);
  return Array.isArray(value) ? value : [];
};
let saved = load();

const notify = () => listeners.forEach((listener) => listener());

const subscribe = (listener) => {
  const onStorage = (event) => {
    if (event.key === KEY) {
      saved = load();
      listener();
    }
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

export const toggleSaved = (place) => {
  saved = saved.some((item) => item.id === place.id)
    ? saved.filter((item) => item.id !== place.id)
    : [...saved, place];
  writeJson(KEY, saved);
  notify();
};

export const useSavedPlaces = () =>
  useSyncExternalStore(subscribe, () => saved);
