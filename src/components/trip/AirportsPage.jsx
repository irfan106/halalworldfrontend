import React from "react";
import { AIRPORTS, AIRPORTS_CHECKED } from "../../data/airports";
import { COUNTRIES } from "../../lib/countries";
import { nearest } from "../../lib/geo";
import { followsRules, useRules } from "../../lib/preferences";
import { isSuggestable } from "../../lib/places";
import usePageTitle from "../../lib/usePageTitle";
import { usePlaces } from "../../lib/usePlaces";
import { PrayerRoomIcon } from "../icons";
import { PlaceLine } from "./PlaceLine";
import "../explore/explore.css";
import "./trip.css";

const Airport = ({ airport }) => {
  const { places, loading } = usePlaces("restaurants", airport.country);
  const rules = useRules();
  const suitable = places.filter((place) => isSuggestable(place) && followsRules(place, rules));
  const inside = suitable.filter((place) => airport.match.test(`${place.name} ${place.address}`));
  const nearby = nearest(suitable.filter((place) => !inside.includes(place)), airport.coords, { limit: 3, maxKm: 8 });

  return (
    <li className="airport">
      <div>
        <h2>
          {airport.name} <span>{airport.code}</span>
        </h2>
        <p>{COUNTRIES[airport.country].name}</p>
      </div>
      <div>
        <h3>
          <PrayerRoomIcon /> Prayer rooms
        </h3>
        <dl>
          {airport.rooms.map(([terminal, where]) => (
            <div key={terminal}>
              <dt>{terminal}</dt>
              <dd>{where}</dd>
            </div>
          ))}
        </dl>
        <p className="airport__source">
          {airport.note && `${airport.note} `}
          Source: <a href={airport.source} target="_blank" rel="noopener noreferrer">{airport.sourceName}</a>
        </p>
      </div>
      <div>
        <h3>Food at the airport</h3>
        {loading ? (
          <p role="status">Loading…</p>
        ) : inside.length > 0 ? (
          <ul className="place-lines">{inside.map((place) => <PlaceLine key={place.id} place={place} />)}</ul>
        ) : (
          <p>None listed inside the airport.</p>
        )}
        {nearby.length > 0 && (
          <>
            <h3>Close by</h3>
            <ul className="place-lines">
              {nearby.map(({ place, km }) => <PlaceLine key={place.id} place={place} km={km} />)}
            </ul>
          </>
        )}
      </div>
    </li>
  );
};

const AirportsPage = () => {
  usePageTitle("Airport prayer rooms and halal food");
  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Airport prayer rooms and halal food</h1>
        <p>
          Room locations come from official pages, checked on {AIRPORTS_CHECKED}. Terminals change, so
          look for the prayer room sign or ask an information desk.
        </p>
      </header>
      <ul className="airports">{AIRPORTS.map((airport) => <Airport key={airport.code} airport={airport} />)}</ul>
    </div>
  );
};

export default AirportsPage;
