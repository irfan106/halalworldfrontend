import React, { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { AIRPORTS, AIRPORTS_CHECKED } from "../../data/airports";
import { PAGES } from "../../lib/pageMeta";
import { COUNTRIES, COUNTRY_LIST } from "../../lib/countries";
import { nearest } from "../../lib/geo";
import { describeWait, localDay } from "../../lib/localDay";
import { isSuggestable, placePath } from "../../lib/places";
import { followsRules, useRules } from "../../lib/preferences";
import { readJson } from "../../lib/storage";
import useCentred from "../../lib/useCentred";
import useNow from "../../lib/useNow";
import usePageTitle from "../../lib/usePageTitle";
import { usePlaces } from "../../lib/usePlaces";
import PlaceCard, { LoadingCards } from "../explore/PlaceCard";
import { PrayerRoomIcon } from "../icons";
import AirportScene from "./AirportScene";
import "../explore/explore.css";
import "./airports.css";

const SECURITY = { before: "Before security", after: "After security" };

const firstAirport = () => {
  const country = readJson("halalworld.country", "jp");
  return AIRPORTS.find((airport) => airport.country === country) || AIRPORTS[0];
};

// A departures board to choose an airport from.
const Board = ({ current }) => {
  // On a phone the board is one long row.
  const board = useCentred(current);

  return (
    <nav ref={board} className="board" aria-label="Airports">
      {COUNTRY_LIST.map(({ code: country, name }) => (
        <section key={country} aria-label={name}>
          <h2>{name}</h2>
          <ul>
            {AIRPORTS.filter((airport) => airport.country === country).map(({ code, name: airport, rooms }) => (
              <li key={code}>
                <Link
                  to={`#${code.toLowerCase()}`}
                  replace
                  state={{ keepScroll: true }}
                  aria-current={code === current ? "true" : undefined}
                >
                  <strong>{code}</strong>
                  <span>{airport}</span>
                  <small>
                    {rooms
                      .filter(([, short, spots]) => short && spots.length > 0)
                      .map(([, short]) => short)
                      .sort()
                      .join(" ")}
                  </small>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
};

const Terminal = ({ name, spots }) => (
  <li className={spots.length > 0 ? "terminal" : "terminal terminal--none"}>
    <h4>
      <PrayerRoomIcon slash={spots.length === 0} />
      {name}
    </h4>
    {spots.length === 0 && <p>No prayer room.</p>}
    {spots.map(({ where, security }) => (
      <p key={`${security}-${where}`}>
        {security && <strong>{SECURITY[security]}</strong>}
        {where}
      </p>
    ))}
  </li>
);

const PrayerLine = ({ airport }) => {
  const { clock, next } = localDay(airport, useNow());
  return (
    <p>
      {`It's ${clock} in ${COUNTRIES[airport.country].name === "Canada" ? airport.name.split(" ")[0] : COUNTRIES[airport.country].name}. `}
      {`${next.name} is at ${next.time}, in ${describeWait(next.minutes).replace(/ /g, "\u00a0")}.`}
    </p>
  );
};

const Food = ({ airport }) => {
  const { places, loading, error } = usePlaces("restaurants", airport.country);
  const rules = useRules();
  const [inside, nearby] = useMemo(() => {
    const suitable = places.filter((place) => isSuggestable(place) && followsRules(place, rules));
    const isInside = (place) => airport.match.test(`${place.name} ${place.address}`);
    return [
      suitable.filter(isInside),
      nearest(suitable.filter((place) => !isInside(place)), airport.coords, { limit: 4, maxKm: 10 }),
    ];
  }, [places, rules, airport]);

  return (
    <>
      <h3>Halal food at the airport</h3>
      {loading ? (
        <LoadingCards count={2} label="Loading restaurants" />
      ) : error ? (
        <p>The restaurants didn't load. Check your internet connection, then reload the page.</p>
      ) : inside.length > 0 ? (
        <ul className="place-cards">
          {inside.map((place) => <PlaceCard key={place.id} place={place} to={placePath(place)} />)}
        </ul>
      ) : (
        <p>
          We haven't found a restaurant inside {airport.name} that states its halal details.{" "}
          <Link to="/contact?type=addition">Tell us if you know one</Link>.
        </p>
      )}
      {nearby.length > 0 && (
        <>
          <h3>Close to the airport</h3>
          <ul className="place-cards">
            {nearby.map(({ place, km }) => <PlaceCard key={place.id} place={place} km={km} to={placePath(place)} />)}
          </ul>
        </>
      )}
    </>
  );
};

const AirportsPage = () => {
  usePageTitle(PAGES["/trip/airports"].title);
  const { hash } = useLocation();
  const airport = AIRPORTS.find(({ code }) => `#${code.toLowerCase()}` === hash) || firstAirport();

  return (
    <>
      <header className="explore-head airports-head">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>Airport prayer rooms and halal food</h1>
            <p>Which terminal, which floor, and whether you can go before or after security.</p>
          </div>
          <AirportScene />
        </div>
      </header>

      {/* The id follows the address, so a link to #icn lands here. */}
      <div id={airport.code.toLowerCase()} className="wrap airports">
        <Board current={airport.code} />
        <article key={airport.code} className="airport">
          <h2>{airport.name}</h2>
          <PrayerLine airport={airport} />
          <h3>Prayer rooms</h3>
          <ul className="terminals">
            {airport.rooms.map(([name, , spots]) => <Terminal key={name} name={name} spots={spots} />)}
          </ul>
          {airport.note && <p>{airport.note}</p>}
          <p className="airport__source">
            From <a href={airport.source} target="_blank" rel="noopener noreferrer">{airport.sourceName}</a>, checked{" "}
            {AIRPORTS_CHECKED}. Rooms can move, so follow the signs or ask an information desk.
          </p>
          <Food airport={airport} />
        </article>
      </div>
    </>
  );
};

export default AirportsPage;
