import { useSyncExternalStore } from "react";
import { readJson, writeJson } from "./storage";

// A small value kept in localStorage and shared by every component and tab.
export const createStore = (key, fallback) => {
  const listeners = new Set();
  const load = () => {
    const value = readJson(key, fallback);
    return Array.isArray(value) === Array.isArray(fallback) ? value : fallback;
  };
  let current = load();

  const set = (change) => {
    current = typeof change === "function" ? change(current) : change;
    writeJson(key, current);
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener) => {
    const onStorage = (event) => {
      if (event.key === key) {
        current = load();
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

  return { get: () => current, set, useValue: () => useSyncExternalStore(subscribe, () => current) };
};
