import { useSyncExternalStore } from "react";

// Keeps the site on the device, so it opens without internet next time.
// Waits until the page is done: it never slows down the first visit.
export const keepForOffline = () => {
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
  const register = () =>
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Blocked by the browser, such as in a private window. The site still works.
    });
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
};

const subscribe = (listener) => {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
};

// Only "no" is certain: a phone on hotel wifi can say yes and still load nothing.
export const useIsOnline = () => useSyncExternalStore(subscribe, () => navigator.onLine !== false);
