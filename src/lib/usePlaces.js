import { useEffect, useMemo, useState } from "react";
import { fromListRow, listFile } from "./placeLists";
import { applyUpdates, updatePlace } from "./updates";
import { loadFile, useList } from "./useList";
import { useUpdates } from "./useUpdates";

const loadPlaces = async (type, country) => {
  if (process.env.NODE_ENV === "development") return (await import("./liveLists")).loadPlaces(type, country);
  const { places, closed } = await loadFile(listFile(type, country));
  const read = (row) => fromListRow(row, type, country);
  return { places: places.map(read), closed: closed.map(read) };
};

const NONE = { places: [], closed: [] };

export const usePlaces = (type, country, { skip = false } = {}) => {
  const updates = useUpdates();
  const { data = NONE, loading, error, refetch } = useList(`${type}-${country}`, () => loadPlaces(type, country), { skip });
  // Places added by hand wait for the list: on their own they would look like
  // the whole of it.
  const { places, closed } = useMemo(
    () => (data.places.length > 0 ? applyUpdates(data, updates, type, country) : data),
    [data, updates, type, country]
  );
  return { places, closed, loading, error, refetch };
};

// Saved and recent places are stored without coordinates and hours, so those
// are added again. The file is large and only loads for someone who has some.
let addDetails = null;
const loadDetails = () =>
  Promise.all([import("./placeExtras"), import("../data/places-extra.json")]).then(([{ addExtras }, extras]) => {
    addDetails = (place) => addExtras(place, extras.default);
  });

export const useWithExtras = (places) => {
  const [, setLoaded] = useState(Boolean(addDetails));
  const isNeeded = places.length > 0;
  useEffect(() => {
    if (!isNeeded || addDetails) return undefined;
    let active = true;
    loadDetails()
      .then(() => active && setLoaded(true))
      // Without them a place only says less.
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isNeeded]);
  const updates = useUpdates();
  const add = addDetails;
  // One that was taken off the list stays, because the visitor chose to keep it.
  return useMemo(
    () => (add ? places.map(add) : places).map((place) => updatePlace(place, updates) || place),
    [places, add, updates]
  );
};
