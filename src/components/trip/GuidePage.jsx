import React, { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import DirectionsIcon from "@mui/icons-material/DirectionsOutlined";
import MapIcon from "@mui/icons-material/PlaceOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import { CITIES } from "../../data/cities";
import { GUIDES } from "../../data/guides";
import { listPath } from "../../lib/areas";
import { describeDistance, distanceKm } from "../../lib/geo";
import { FAR_FOOD_KM, planStops, PRAYER_KM } from "../../lib/guideStops";
import { timeZoneOf } from "../../lib/hours";
import { followsRules, useRules } from "../../lib/preferences";
import { guideTitle } from "../../lib/pageMeta";
import { placePath } from "../../lib/places";
import { dateAt, defaultMethod, formatTime, prayerTimes } from "../../lib/prayer";
import useCentred from "../../lib/useCentred";
import usePageTitle from "../../lib/usePageTitle";
import { usePlaces } from "../../lib/usePlaces";
import PlaceCard, { LoadingCards } from "../explore/PlaceCard";
import { CityIcon } from "../icons";
import NotFound from "../layout/NotFound";
import CityArt from "./CityArt";
import SightArt from "./SightArt";
import "../explore/explore.css";
import "./guide.css";

// The day in three parts, each with its meal and the prayer that falls in it.
const PARTS = [
  { key: "morning", name: "Morning", meal: "Early lunch", prayer: ["Dhuhr", "dhuhr"] },
  { key: "afternoon", name: "Afternoon", meal: "Late lunch or a snack", prayer: ["Asr", "asr"] },
  { key: "evening", name: "Evening", meal: "Dinner", prayer: ["Maghrib", "maghrib"] },
];

// For a last sight that is at its best before dark.
const SUNSET = { ...PARTS[2], key: "sunset", name: "Late afternoon" };

const FOOD_TITLES = { near: " nearby", far: ", a little further away", ask: " nearby, ask first" };

const mapUrl = ({ name, coords }) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${coords.lat},${coords.lng}`)}`;

const transitUrl = (from, to) =>
  `https://www.google.com/maps/dir/?api=1&travelmode=transit&origin=${encodeURIComponent(
    `${from.coords.lat},${from.coords.lng}`
  )}&destination=${encodeURIComponent(`${to.coords.lat},${to.coords.lng}`)}`;

const CitySwitch = ({ current, country }) => {
  const row = useCentred(current);
  const guides = GUIDES.filter(({ id }) => CITIES.find((city) => city.id === id).country === country);
  return (
    <nav className="city-switch" aria-label="City guides">
      <ul ref={row}>
        {guides.map(({ id, title }) => (
          <li key={id}>
            <Link to={`/trip/guides/${id}`} aria-label={title} aria-current={id === current ? "page" : undefined}>
              <CityArt scene={id} />
              {title.replace("One day in ", "")}
            </Link>
          </li>
        ))}
      </ul>
      <Link className="icon-link" to={`/trip?country=${country}#guides-title`}>
        <CityIcon />
        All city guides
      </Link>
    </nav>
  );
};

const NearbyPlaces = ({ city, meal, food, how, mosque, hasRules }) => (
  <div className="day-stop__places">
    <section>
      <h3>{meal + FOOD_TITLES[food.length > 0 ? how : "near"]}</h3>
      {food.length > 0 && how === "ask" && <p>We don't have every halal detail for these. Ask before you order.</p>}
      {food.length > 0 ? (
        <ul className="place-cards">
          {food.map(({ place, km }) => <PlaceCard key={place.id} place={place} km={km} to={placePath(place)} />)}
        </ul>
      ) : (
        <div className="day-stop__none">
          <p>
            {hasRules
              ? `No restaurant within ${FAR_FOOD_KM} km meets your halal rules.`
              : `We don't list a halal restaurant within ${FAR_FOOD_KM} km.`}
          </p>
          <Link className="button" to={listPath("restaurants", city.country, city.area)}>
            See all in {city.area}
          </Link>
        </div>
      )}
    </section>
    <section>
      <h3>Closest place to pray</h3>
      {mosque ? (
        <ul className="place-cards">
          <PlaceCard place={mosque.place} km={mosque.km} to={placePath(mosque.place)} />
        </ul>
      ) : (
        <div className="day-stop__none">
          <p>{`We don't list a mosque or prayer room within ${PRAYER_KM} km.`}</p>
        </div>
      )}
    </section>
  </div>
);

const Guide = ({ guide }) => {
  usePageTitle(guideTitle(guide));
  const city = CITIES.find(({ id }) => id === guide.id);
  const rules = useRules();
  const restaurants = usePlaces("restaurants", city.country);
  const mosques = usePlaces("mosques", city.country);
  const loading = restaurants.loading || mosques.loading;
  const failed = [restaurants, mosques].filter(({ error }) => error);
  const timeZone = timeZoneOf(city);
  const times = prayerTimes(city.coords, dateAt(timeZone), defaultMethod(city.country));

  const stops = useMemo(
    () => planStops(guide, restaurants.places.filter((place) => followsRules(place, rules)), mosques.places),
    [restaurants.places, mosques.places, rules, guide]
  );

  return (
    <>
      <header className="explore-head guide-head">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>{guide.title}</h1>
            <p>{guide.summary}</p>
          </div>
          <CitySwitch current={guide.id} country={city.country} />
        </div>
      </header>

      <div className="wrap guide">
        {failed.length > 0 && (
          <div className="guide__error" role="alert">
            <p>The places nearby didn't load. Check your internet connection, then try again.</p>
            <button type="button" className="button button--primary" onClick={() => failed.forEach(({ refetch }) => refetch())}>
              <RefreshIcon aria-hidden="true" />
              Try again
            </button>
          </div>
        )}
        <ol className="day">
          {stops.map(({ sight, food, how, mosque }, index) => {
            const { key, name, meal, prayer } = sight.beforeDark ? SUNSET : PARTS[index];
            const next = stops[index + 1]?.sight;
            return (
              <li key={sight.name} className="day-stop">
                <div className={`day-stop__sight day-stop__sight--${key}`}>
                  <div>
                    <p className="day-stop__part">{name}</p>
                    <h2>{sight.name}</h2>
                    <p>{sight.note}</p>
                    <p className="day-stop__prayer">
                      <strong>{prayer[0]}</strong> starts at <strong>{formatTime(times[prayer[1]], timeZone)}</strong> today
                    </p>
                    <a
                      className="button"
                      href={mapUrl(sight)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${sight.name} in Google Maps`}
                    >
                      <MapIcon aria-hidden="true" />
                      Open in Maps
                    </a>
                  </div>
                  <SightArt city={guide.id} index={index} />
                </div>

                {loading ? (
                  <LoadingCards count={3} label="Loading places nearby" />
                ) : (
                  failed.length === 0 && (
                    <NearbyPlaces
                      city={city}
                      meal={meal}
                      food={food}
                      how={how}
                      mosque={mosque}
                      hasRules={rules.length > 0}
                    />
                  )
                )}

                {next && (
                  <p className="day-stop__hop">
                    <span>
                      {describeDistance(distanceKm(sight.coords, next.coords))} to {next.name}
                    </span>
                    <a href={transitUrl(sight, next)} target="_blank" rel="noopener noreferrer">
                      <DirectionsIcon aria-hidden="true" />
                      Directions
                    </a>
                  </p>
                )}
              </li>
            );
          })}
        </ol>
        <p className="guide__note">
          Food and prayer stops come from our listings and follow your halal rules. Check opening times before you set off.
        </p>
      </div>
    </>
  );
};

const GuidePage = () => {
  const { cityId } = useParams();
  const guide = GUIDES.find(({ id }) => id === cityId);
  return guide ? <Guide key={guide.id} guide={guide} /> : <NotFound />;
};

export default GuidePage;
