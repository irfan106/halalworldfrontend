import { createStore } from "./createStore";

const LIMIT = 6;
const recent = createStore("halalworld.recent", []);

export const addRecent = (place) =>
  recent.set((current) => [place, ...current.filter((item) => item.id !== place.id)].slice(0, LIMIT));

export const clearRecent = () => recent.set([]);

export const useRecentPlaces = recent.useValue;
