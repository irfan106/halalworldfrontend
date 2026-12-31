import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_MOSQUES, GET_RESTAURANTS } from "../components/explore/placeQueries";
import { addExtras, fromOpenStreetMap, tidyPlaces } from "./placeExtras";
import { toPlace } from "./places";

// Coordinates, local-language addresses and most hours come from OpenStreetMap,
// the other hours (hoursFrom) and most phones from the restaurants' own websites. They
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

// Places the database doesn't have, for the countries that have some.
const MORE = {
  jp: () => import("../data/places-japan.json"),
  sk: () => import("../data/places-korea.json"),
  cand: () => import("../data/places-canada.json"),
};
const more = {};

const useMorePlaces = (country) => {
  const [, setLoaded] = useState(null);
  useEffect(() => {
    if (!MORE[country] || more[country]) return undefined;
    let active = true;
    MORE[country]()
      .then((module) => (more[country] = module.default))
      // Without them the list is shorter, but still works.
      .catch(() => (more[country] = { restaurants: [], mosques: [] }))
      .then((loaded) => active && setLoaded(loaded));
    return () => {
      active = false;
    };
  }, [country]);
  return MORE[country] ? more[country] : null;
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

export const usePlaces = (type, country, { skip = false } = {}) => {
  const extra = usePlaceExtras();
  const others = useMorePlaces(country);
  const isWaiting = !skip && others === undefined;
  const { loading, error, data, refetch } = useQuery(
    type === "restaurants" ? GET_RESTAURANTS : GET_MOSQUES,
    // Show the places that did load even if a few records are invalid.
    { variables: { country }, skip, errorPolicy: "all", notifyOnNetworkStatusChange: true }
  );
  const { places, closed } = useMemo(
    () =>
      tidyPlaces([
        ...(data?.places || []).filter(Boolean).map((raw) => addExtras(toPlace(raw, type, country), extra)),
        // Added to the database's places, never shown before them: on their own
        // they would look like the whole list.
        ...((!skip && data?.places?.length && others?.[type]) || []).map((row) => fromOpenStreetMap(row, type, country)),
      ]),
    [data, type, country, extra, others, skip]
  );
  return { places, closed, loading: loading || isWaiting, error: places.length === 0 ? error : undefined, refetch };
};

// Saved and recent places are stored without extras, so add them again.
export const useWithExtras = (places) => {
  const extra = usePlaceExtras();
  return useMemo(() => places.map((place) => addExtras(place, extra)), [places, extra]);
};
