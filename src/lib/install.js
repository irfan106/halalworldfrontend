import { useSyncExternalStore } from "react";

// Chrome and Edge offer to install the site once, soon after it opens. Kept
// until someone presses our own button, so nothing pops up by itself.
let offer = null;
const listeners = new Set();
const setOffer = (next) => {
  offer = next;
  listeners.forEach((listener) => listener());
};

export const listenForInstall = () => {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    setOffer(event);
  });
  window.addEventListener("appinstalled", () => setOffer(null));
};

const install = async () => {
  const current = offer;
  // An offer works once. The browser sends a new one if the visitor says no.
  setOffer(null);
  await current?.prompt();
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// The function that opens the browser's own install window, or null.
export const useInstall = () => (useSyncExternalStore(subscribe, () => offer) ? install : null);

export const isOpenedAsApp = () =>
  window.navigator.standalone === true || Boolean(window.matchMedia?.("(display-mode: standalone)").matches);
