import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import SwapIcon from "@mui/icons-material/SwapVert";
import { findRoute, stopCoords, stopNames } from "../../data/routes";
import { COUNTRIES, COUNTRY_LIST } from "../../lib/countries";
import { nearest } from "../../lib/geo";
import { followsRules, useRules } from "../../lib/preferences";
import { halalScore, isSuggestable, placePath } from "../../lib/places";
import usePageTitle from "../../lib/usePageTitle";
import { usePlaces } from "../../lib/usePlaces";
import LoadingRows from "../explore/LoadingRows";
import { PlaceLine } from "./PlaceLine";
import "../explore/explore.css";
import "./trip.css";

const DEFAULTS = {
  jp: ["Tokyo", "Kyoto"],
  sk: ["Seoul", "Busan"],
  cand: ["Toronto", "Montreal"],
};
const DISTANCES = [2, 5, 10];

const Stop = ({ name, coords, km, restaurants, mosques, rules }) => {
  const food = nearest(
    restaurants.filter((place) => isSuggestable(place) && followsRules(place, rules)),
    coords,
    { limit: 500, maxKm: km }
  );
  const best = [...food]
    .sort((a, b) => halalScore(b.place) - halalScore(a.place) || a.km - b.km)
    .slice(0, 3);
  const [prayer] = nearest(mosques, coords, { limit: 1, maxKm: km });

  return (
    <li className={food.length > 0 || prayer ? "stop" : "stop stop--empty"}>
      <h2>{name}</h2>
      {food.length === 0 ? (
        <p className="stop__none">{`No matching restaurants listed within ${km} km. Eat before you get here.`}</p>
      ) : (
        <>
          <p className="stop__count">
            {food.length === 1 ? "1 restaurant" : `${food.length} restaurants`} within {km} km
          </p>
          <ul className="place-lines">
            {best.map(({ place, km: away }) => (
              <PlaceLine key={place.id} place={place} km={away} />
            ))}
          </ul>
        </>
      )}
      {prayer && (
        <p className="stop__prayer">
          Pray at <Link to={placePath(prayer.place)}>{prayer.place.name}</Link>
        </p>
      )}
    </li>
  );
};

const RoutePlanner = () => {
  usePageTitle("Halal food along your route");
  const [params, setParams] = useSearchParams();
  const country = COUNTRIES[params.get("country")] ? params.get("country") : "jp";
  const names = stopNames(country);
  const pick = (value, fallback) => (names.includes(value) ? value : fallback);
  const from = pick(params.get("from"), DEFAULTS[country][0]);
  const to = pick(params.get("to"), DEFAULTS[country][1]);
  const km = DISTANCES.includes(Number(params.get("km"))) ? Number(params.get("km")) : 5;
  const rules = useRules();

  const restaurants = usePlaces("restaurants", country);
  const mosques = usePlaces("mosques", country);
  const route = findRoute(country, from, to);

  const update = (changes) =>
    setParams({ country, from, to, km: String(km), ...changes }, { replace: true });

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Halal food along your route</h1>
        <p>Choose two cities to see where you can eat and pray at each main stop on the way.</p>
      </header>

      <form className="route-form" onSubmit={(event) => event.preventDefault()}>
        <label>
          Country
          <select className="field" value={country} onChange={(event) => setParams({ country: event.target.value }, { replace: true })}>
            {COUNTRY_LIST.map(({ code, name }) => (
              <option key={code} value={code}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          From
          <select className="field" value={from} onChange={(event) => update({ from: event.target.value })}>
            {names.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <button type="button" className="route-form__swap" aria-label="Swap start and end" onClick={() => update({ from: to, to: from })}>
          <SwapIcon />
        </button>
        <label>
          To
          <select className="field" value={to} onChange={(event) => update({ to: event.target.value })}>
            {names.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>
          Distance from station
          <select className="field" value={km} onChange={(event) => update({ km: event.target.value })}>
            {DISTANCES.map((value) => <option key={value} value={value}>{`${value} km`}</option>)}
          </select>
        </label>
      </form>

      {route.length < 2 ? (
        <div className="notice">
          <h2>{from === to ? "Choose two different cities" : "No direct line between these cities"}</h2>
          <p>{from === to ? "Pick another start or end." : "Try cities on the same side of the country."}</p>
        </div>
      ) : restaurants.loading || mosques.loading ? (
        <LoadingRows count={4} />
      ) : restaurants.error ? (
        <div className="notice">
          <h2>The places didn't load</h2>
          <p>Check your internet connection, then try again.</p>
          <button type="button" className="button button--primary" onClick={() => restaurants.refetch()}>Try again</button>
        </div>
      ) : (
        <>
          <ol className="route">
            {route.map((name) => (
              <Stop
                key={name}
                name={name}
                coords={stopCoords(country, name)}
                km={km}
                restaurants={restaurants.places}
                mosques={mosques.places}
                rules={rules}
              />
            ))}
          </ol>
          <p className="trip-note">
            Stops are major stations. Not every train calls at all of them, so check your timetable.
            Distances are approximate.
          </p>
        </>
      )}
    </div>
  );
};

export default RoutePlanner;
