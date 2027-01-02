import { useEffect, useMemo } from "react";
import { LISTINGS_URL } from "./api";
import { createStore } from "./createStore";
import { isMarkedClosed, NO_UPDATES, updatePlace } from "./updates";

// Kept on the device, so lists are right at once and without internet.
const store = createStore("halalworld.updates", NO_UPDATES);

// Browsers keep the reply for a few minutes. After a change made on this device
// that copy is older than what's shown here, so the next visit asks for a new one.
const changedHere = createStore("halalworld.changedHere", 0);
const FEW_MINUTES = 10 * 60 * 1000;
const keep = (change) => {
  changedHere.set(Date.now());
  store.set(change);
};

let request = null;
export const loadUpdates = () => {
  request =
    request ||
    fetch(`${LISTINGS_URL}/updates`, { cache: Date.now() - changedHere.get() < FEW_MINUTES ? "reload" : "default" })
      .then((response) => response.json())
      .then(({ changes, confirmed }) => {
        if (!changes || !confirmed) throw new Error("The corrections didn't load");
        const next = { changes, confirmed };
        if (JSON.stringify(next) !== JSON.stringify(store.get())) store.set(next);
      })
      // The listings still work without them.
      .catch(() => {
        request = null;
      });
  return request;
};

export const useUpdates = () => {
  useEffect(() => {
    loadUpdates();
  }, []);
  return store.useValue();
};

// The same for one place that didn't come from a list.
export const useUpdated = (place) => {
  const updates = useUpdates();
  return useMemo(() => {
    const next = place && updatePlace(place, updates);
    return { place: next || undefined, isClosed: Boolean(next) && isMarkedClosed(next, updates), isHidden: Boolean(place) && !next };
  }, [place, updates]);
};

// A tap counts here straight away. Everyone else sees it within a few minutes.
export const confirmHere = (id) =>
  keep((current) => ({
    ...current,
    confirmed: { ...current.confirmed, [id]: new Date().toISOString().slice(0, 10) },
  }));

// What the admin page just saved, without waiting for the next visit.
export const keepChange = (id, change) =>
  keep((current) => {
    const { [id]: before, ...others } = current.changes;
    return { ...current, changes: change ? { ...others, [id]: change } : others };
  });
export const keepUpdates = ({ changes, confirmed }) => store.set({ changes, confirmed });
