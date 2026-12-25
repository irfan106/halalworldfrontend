import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_MOSQUES, GET_RESTAURANTS } from "../components/explore/placeQueries";
import { PLACE_DETAILS } from "../data/placeDetails";
import { toPlace } from "./places";

// Coordinates, local-language addresses and most hours come from OpenStreetMap,
// the other hours from the restaurants' own websites (hoursFrom). They
// are loaded apart from the main bundle because the file is large.
let extras = null;
let request = null;
const loadExtras = () => {
  request =
    request ||
    import("../data/places-extra.json")
      .then((module) => (extras = module.default))
      .catch(() => {
        request = null;
        return null;
      });
  return request;
};

const EMPTY = { coords: {}, hours: {}, hoursFrom: {}, local: {} };

const usePlaceExtras = () => {
  const [value, setValue] = useState(extras);
  useEffect(() => {
    let active = true;
    if (!value) loadExtras().then((loaded) => active && loaded && setValue(loaded));
    return () => {
      active = false;
    };
  }, [value]);
  return value || EMPTY;
};

const addExtras = (place, { coords, hours, hoursFrom, local }) => {
  const point = coords[place.id];
  return {
    ...place,
    coords: point ? { lat: point[0], lng: point[1] } : null,
    isApproximate: Boolean(point?.[2]),
    hours: hours[place.id] || null,
    hoursUrl: hoursFrom[place.id] || "",
    localAddress: local[place.id] || "",
    ...PLACE_DETAILS[place.id],
  };
};

export const usePlaces = (type, country, { skip = false } = {}) => {
  const extra = usePlaceExtras();
  const { loading, error, data, refetch } = useQuery(
    type === "restaurants" ? GET_RESTAURANTS : GET_MOSQUES,
    // Show the places that did load even if a few records are invalid.
    { variables: { country }, skip, errorPolicy: "all", notifyOnNetworkStatusChange: true }
  );
  const places = useMemo(
    () =>
      (data?.places || []).filter(Boolean).map((raw) => addExtras(toPlace(raw, type, country), extra)),
    [data, type, country, extra]
  );
  return { places, loading, error: places.length === 0 ? error : undefined, refetch };
};

// Saved and recent places are stored without extras, so add them again.
export const useWithExtras = (places) => {
  const extra = usePlaceExtras();
  return useMemo(() => places.map((place) => addExtras(place, extra)), [places, extra]);
};
