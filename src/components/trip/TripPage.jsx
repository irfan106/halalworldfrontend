import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AIRPORTS } from "../../data/airports";
import { CITIES } from "../../data/cities";
import { GUIDES } from "../../data/guides";
import { DEFAULT_TRIPS, findRoute } from "../../data/routes";
import { PAGES } from "../../lib/pageMeta";
import { COUNTRIES, COUNTRY_LIST } from "../../lib/countries";
import { timeZoneOf } from "../../lib/hours";
import { dateAt, defaultMethod, formatDate, formatTime, prayerTimes, ramadanDates } from "../../lib/prayer";
import { readJson } from "../../lib/storage";
import usePageTitle from "../../lib/usePageTitle";
import { CountryScene } from "../home/HeroScene";
import AirportScene from "./AirportScene";
import CityArt from "./CityArt";
import RamadanScene from "./RamadanScene";
import StoreScene from "./StoreScene";
import TrainScene from "./TrainScene";
import "../explore/explore.css";
import "./trip-hub.css";

const describeRoute = (country) => {
  const [from, to] = DEFAULT_TRIPS[country];
  return `${from} to ${to} has ${findRoute(country, from, to).length} stops. See where to eat and pray at each one.`;
};

const describeRamadan = (city) => {
  const timeZone = timeZoneOf(city);
  const today = dateAt(timeZone);
  const { days } = ramadanDates(today);
  const isRamadan = days.some((day) => day.getTime() === today.getTime());
  const iftar = formatTime(prayerTimes(city.coords, isRamadan ? today : days[0], defaultMethod(city.country)).maghrib, timeZone);
  return isRamadan
    ? `Iftar in ${city.name} is at ${iftar} today. See who's open.`
    : `It should start around ${formatDate(days[0])}. The first iftar in ${city.name} is at ${iftar}.`;
};

const describeAirports = (country) => {
  const names = AIRPORTS.filter((airport) => airport.country === country).map(({ name }) => name);
  const listed = names.length > 3 ? `${names.slice(0, 2).join(", ")} and ${names.length - 2} more` : names.join(", ").replace(/, ([^,]*)$/, " and $1");
  return `${listed}. Which terminal, which floor, and where to eat.`;
};

const toolsFor = (country) => {
  const city = CITIES.find((item) => item.country === country);
  const airport = AIRPORTS.find((item) => item.country === country);
  return [
    { id: "route", to: `/trip/route?country=${country}`, title: "Food along your route", text: describeRoute(country), art: <TrainScene country={country} /> },
    { id: "ramadan", to: `/trip/ramadan?city=${city.id}`, title: "Ramadan times", text: describeRamadan(city), art: <RamadanScene /> },
    { id: "airports", to: `/trip/airports#${airport.code.toLowerCase()}`, title: "Airport prayer rooms", text: describeAirports(country), art: <AirportScene /> },
    // Labels in Canada are in English, so there the ingredient checker helps more.
    country === "cand"
      ? { id: "store", to: "/numbers", title: "Ingredient checker", text: "Type what the label says and see what to avoid.", art: <StoreScene /> }
      : {
          id: "store",
          to: `/trip/convenience-stores?country=${country}`,
          title: "Convenience store guide",
          text: `The words to look for on a label in ${COUNTRIES[country].name}.`,
          art: <StoreScene />,
        },
  ];
};

const TripPage = () => {
  usePageTitle(PAGES["/trip"].title);
  const [params] = useSearchParams();
  const chosen = params.get("country") || readJson("halalworld.country", "jp");
  const country = COUNTRIES[chosen] ? chosen : "jp";

  return (
    <>
      <header className="explore-head trip-head">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>Plan a trip</h1>
            <p>Work out meals and prayers before you leave, so the day itself is easy.</p>
            <nav className="pills" aria-label="Country">
              {COUNTRY_LIST.map(({ code, name }) => (
                <Link key={code} to={`?country=${code}`} replace aria-current={code === country ? "page" : undefined}>
                  {name}
                </Link>
              ))}
            </nav>
          </div>
          <CountryScene country={country} />
        </div>
      </header>

      <div className="wrap trip">
        <h2 className="visually-hidden">Plan for {COUNTRIES[country].name}</h2>
        <ul className="trip-tiles">
          {toolsFor(country).map(({ id, to, title, text, art }) => (
            <li key={id} className={`trip-tile trip-tile--${id}`}>
              <h3>
                <Link to={to}>{title}</Link>
              </h3>
              <p>{text}</p>
              {art}
            </li>
          ))}
        </ul>

        <section aria-labelledby="guides-title">
          <h2 id="guides-title">One day in the city</h2>
          <p>Three sights in a day, with halal food and a place to pray near each one.</p>
          <ul className="day-cards">
            {GUIDES.map(({ id, title, sights }) => (
              <li key={id} className="day-card">
                <CityArt scene={id} />
                <h3>
                  <Link to={`/trip/guides/${id}`} aria-label={title}>
                    {title.replace("One day in ", "")}
                  </Link>
                </h3>
                <ol>
                  {sights.map(({ name }) => <li key={name}>{name}</li>)}
                </ol>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
};

export default TripPage;
