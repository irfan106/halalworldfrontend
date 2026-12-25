import { createStore } from "./createStore";

const saved = createStore("halalworld.saved", []);

export const toggleSaved = (place) =>
  saved.set((current) =>
    current.some((item) => item.id === place.id)
      ? current.filter((item) => item.id !== place.id)
      : [...current, place]
  );

export const useSavedPlaces = saved.useValue;
