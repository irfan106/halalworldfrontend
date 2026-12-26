import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import SwapIcon from "@mui/icons-material/SwapVert";
import RefreshIcon from "@mui/icons-material/Refresh";
import PreviousIcon from "@mui/icons-material/ChevronLeft";
import NextIcon from "@mui/icons-material/ChevronRight";
import { DEFAULT_TRIPS, findRoute, stopCoords, stopNames } from "../../data/routes";
import { PAGES } from "../../lib/pageMeta";
import { COUNTRIES, COUNTRY_LIST } from "../../lib/countries";
import { nearest } from "../../lib/geo";
import { followsRules, useRules } from "../../lib/preferences";
import { halalScore, isSuggestable, placePath } from "../../lib/places";
import useCentred from "../../lib/useCentred";
import usePageTitle from "../../lib/usePageTitle";
import { usePlaces } from "../../lib/usePlaces";
import Dropdown from "../controls/Dropdown";
import PlaceCard, { LoadingCards } from "../explore/PlaceCard";
import TrainScene from "./TrainScene";
import "../explore/explore.css";
import "./route.css";

const DISTANCES = [2, 5, 10];
const PAGE = 6;

const countPlaces = (count) => (count === 1 ? "1 restaurant" : `${count} restaurants`);

// The map above a train door: every stop, and how much there is to eat there.
const LineMap = ({ stops, current, onChoose, ready }) => {
  const row = useCentred(`${stops[0].name} ${stops.length} ${current}`);
  return (
    <div className="line-map">
      <ol ref={row} aria-label="Stops">
        {stops.map(({ name, food }) => (
          <li key={name} className={ready && food.length === 0 ? "is-empty" : undefined}>
            <button type="button" aria-current={name === current ? "step" : undefined} onClick={() => onChoose(name)}>
              <strong>{name}</strong>
              <i aria-hidden="true" />
              <span>{!ready ? "\u00a0" : food.length === 0 ? "No food listed" : countPlaces(food.length)}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
};

// The closest stop with food, looking back along the line first: you can still
// eat before you get here.
const findFoodStop = (stops, index) => {
  for (let away = 1; away < stops.length; away++) {
    const stop = [stops[index - away], stops[index + away]].find((item) => item?.food.length > 0);
    if (stop) return stop;
  }
  return null;
};

const StopDetails = ({ stops, index, km, onChoose }) => {
  const [shown, setShown] = useState(PAGE);
  const { name, food, prayer } = stops[index];
  const foodStop = food.length === 0 ? findFoodStop(stops, index) : null;
  const previous = stops[index - 1];
  const next = stops[index + 1];

  return (
    <article className="route-stop">
      <h2>{name}</h2>
      {food.length > 0 ? (
        <>
          <p>{`${countPlaces(food.length)} within ${km} km of the station${food.length > 1 ? ", best halal details first" : ""}.`}</p>
          <ul className="place-cards">
            {food.slice(0, shown).map(({ place, km: away }) => (
              <PlaceCard key={place.id} place={place} km={away} to={placePath(place)} />
            ))}
          </ul>
          {food.length > shown && (
            <button type="button" className="button route-stop__more" onClick={() => setShown(shown + 2 * PAGE)}>
              Show more restaurants
            </button>
          )}
        </>
      ) : (
        <>
          <p>{`We don't list a restaurant within ${km} km that meets your halal rules.`}</p>
          {foodStop && (
            <button type="button" className="button route-stop__more" onClick={() => onChoose(foodStop.name)}>
              Eat in {foodStop.name} instead
            </button>
          )}
        </>
      )}

      <h3>Places to pray</h3>
      {prayer.length > 0 ? (
        <ul className="place-cards">
          {prayer.map(({ place, km: away }) => (
            <PlaceCard key={place.id} place={place} km={away} to={placePath(place)} />
          ))}
        </ul>
      ) : (
        <p>{`We don't list a mosque or prayer room within ${km} km.`}</p>
      )}

      <nav className="route-stop__nav" aria-label="Other stops">
        {previous && (
          <button type="button" className="button" onClick={() => onChoose(previous.name)}>
            <PreviousIcon aria-hidden="true" />
            {previous.name}
          </button>
        )}
        {next && (
          <button type="button" className="button button--primary" onClick={() => onChoose(next.name)}>
            Next stop: {next.name}
            <NextIcon aria-hidden="true" />
          </button>
        )}
      </nav>
    </article>
  );
};

const RoutePlanner = () => {
  usePageTitle(PAGES["/trip/route"].title);
  const [params, setParams] = useSearchParams();
  const country = COUNTRIES[params.get("country")] ? params.get("country") : "jp";
  const names = stopNames(country);
  const cities = names.map((name) => ({ value: name, label: name }));
  const pick = (value, fallback) => (names.includes(value) ? value : fallback);
  const from = pick(params.get("from"), DEFAULT_TRIPS[country][0]);
  const to = pick(params.get("to"), DEFAULT_TRIPS[country][1]);
  const km = DISTANCES.includes(Number(params.get("km"))) ? Number(params.get("km")) : 5;
  const rules = useRules();

  const restaurants = usePlaces("restaurants", country);
  const mosques = usePlaces("mosques", country);
  const loading = restaurants.loading || mosques.loading;

  const stops = useMemo(() => {
    const suitable = restaurants.places.filter((place) => isSuggestable(place) && followsRules(place, rules));
    return findRoute(country, from, to).map((name) => {
      const coords = stopCoords(country, name);
      return {
        name,
        food: nearest(suitable, coords, { limit: Infinity, maxKm: km }).sort(
          (a, b) => halalScore(b.place) - halalScore(a.place) || a.km - b.km
        ),
        prayer: nearest(mosques.places, coords, { limit: 3, maxKm: km }),
      };
    });
  }, [restaurants.places, mosques.places, rules, country, from, to, km]);

  const index = Math.max(0, stops.findIndex(({ name }) => name === params.get("stop")));
  const current = stops[index]?.name;

  // Changing the start or end begins the trip again at its first stop.
  const update = (changes) => setParams({ country, from, to, km: String(km), ...changes }, { replace: true });

  // The buttons under a long list would leave you far below the next stop's name.
  const chooseBelow = (stop) => {
    update({ stop });
    document.getElementById("line").scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <>
      <header className="explore-head route-head">
        <div className="wrap">
          <div className="explore-head__top">
            <nav className="pills" aria-label="Country">
              {COUNTRY_LIST.map(({ code, name }) => (
                <Link key={code} to={`?country=${code}`} replace aria-current={code === country ? "page" : undefined}>
                  {name}
                </Link>
              ))}
            </nav>
            <h1>Halal food along your route</h1>
            <p>Choose two cities to see where you can eat and pray at each main stop on the way.</p>
            <div className="route-form">
              <Dropdown label="From" options={cities} value={from} onChange={(value) => update({ from: value })} />
              <button type="button" aria-label="Swap start and end" onClick={() => update({ from: to, to: from })}>
                <SwapIcon />
              </button>
              <Dropdown label="To" options={cities} value={to} onChange={(value) => update({ to: value })} />
            </div>
          </div>
          <TrainScene country={country} />
        </div>
      </header>

      <div className="wrap route">
        {stops.length < 2 ? (
          <div className="notice">
            <h2>{from === to ? "Choose two different cities" : "No direct line between these cities"}</h2>
            <p>{from === to ? "Pick another start or end." : "Try cities on the same side of the country."}</p>
          </div>
        ) : restaurants.error ? (
          <div className="notice">
            <h2>The places didn't load</h2>
            <p>Check your internet connection, then try again.</p>
            <button type="button" className="button button--primary" onClick={() => restaurants.refetch()}>
              <RefreshIcon aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : (
          <>
            <div id="line" className="route__head">
              <h2>{`${from} to ${to}, ${stops.length} stops`}</h2>
              <div className="pills" role="group" aria-label="Distance from the station">
                {DISTANCES.map((value) => (
                  <button key={value} type="button" aria-pressed={value === km} onClick={() => update({ km: value, stop: current })}>
                    Within {value} km
                  </button>
                ))}
              </div>
            </div>
            <LineMap stops={stops} current={current} ready={!loading} onChoose={(stop) => update({ stop })} />
            {loading ? (
              <div className="route-stop">
                <h2>{current}</h2>
                <LoadingCards count={3} label="Loading restaurants" />
              </div>
            ) : (
              <StopDetails key={current} stops={stops} index={index} km={km} onChoose={chooseBelow} />
            )}
            <p className="route__note">
              Stops are major stations. Not every train calls at all of them, so check your timetable.
              Distances are approximate.
            </p>
          </>
        )}
      </div>
    </>
  );
};

export default RoutePlanner;
