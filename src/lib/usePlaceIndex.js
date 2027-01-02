import { useEffect, useMemo, useState } from "react";
import { fromIndexRow, INDEX_FILE } from "./placeIndex";
import { isMarkedClosed, updatePlace } from "./updates";
import { useUpdates } from "./useUpdates";

// Every place, and every shop, for the search box. Kept for the whole visit.
let index = null;
let request = null;

const loadIndex = () => {
  request =
    request ||
    Promise.all([
      fetch(INDEX_FILE).then((response) => {
        if (!response.ok) throw new Error("The list of places didn't load");
        return response.json();
      }),
      import("../data/shops.json"),
    ])
      .then(([rows, shops]) => (index = { places: rows.map(fromIndexRow), shops: shops.default }))
      .catch((error) => {
        request = null;
        throw error;
      });
  return request;
};

export const usePlaceIndex = () => {
  const [state, setState] = useState({ index, failed: false });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (index) return undefined;
    let active = true;
    loadIndex()
      .then(() => active && setState({ index, failed: false }))
      .catch(() => active && setState({ index: null, failed: true }));
    return () => {
      active = false;
    };
  }, [attempt]);
  const retry = () => {
    setState({ index: null, failed: false });
    setAttempt((count) => count + 1);
  };
  // Corrections made after the file was written.
  const updates = useUpdates();
  const updated = useMemo(
    () =>
      state.index && {
        ...state.index,
        places: state.index.places
          .filter((place) => !isMarkedClosed(place, updates))
          .map((place) => updatePlace(place, updates))
          .filter(Boolean),
      },
    [state.index, updates]
  );
  return { ...state, index: updated, retry };
};
