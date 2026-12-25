import React from "react";
import { Link, useParams } from "react-router-dom";
import { CITIES } from "../../data/cities";
import { GUIDES } from "../../data/guides";
import { distanceKm, nearest } from "../../lib/geo";
import { timeZoneOf } from "../../lib/hours";
import { followsRules, useRules } from "../../lib/preferences";
import { halalScore, isSuggestable, placePath } from "../../lib/places";
import { dateAt, defaultMethod, formatTime, prayerTimes } from "../../lib/prayer";
import usePageTitle from "../../lib/usePageTitle";
import { usePlaces } from "../../lib/usePlaces";
import LoadingRows from "../explore/LoadingRows";
import NotFound from "../layout/NotFound";
import CityArt from "./CityArt";
import { PlaceLine } from "./PlaceLine";
import "../explore/explore.css";
import "./trip.css";

const MEALS = [
  { title: "Early lunch", prayer: ["Dhuhr", "dhuhr"] },
  { title: "Late lunch or a snack", prayer: ["Asr", "asr"] },
  { title: "Dinner", prayer: ["Maghrib", "maghrib"] },
];

// Halal certification scores 100, so it is worth walking up to 1 km further for.
const KM_PER_POINT = 0.01;

const mapsUrl = ({ name, coords }) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${coords.lat},${coords.lng}`)}`;

const Guide = ({ guide }) => {
  usePageTitle(guide.title);
  const city = CITIES.find(({ id }) => id === guide.id);
  const rules = useRules();
  const restaurants = usePlaces("restaurants", city.country);
  const mosques = usePlaces("mosques", city.country);
  const timeZone = timeZoneOf(city);
  const times = prayerTimes(city.coords, dateAt(timeZone), defaultMethod(city.country));

  // Suggest each restaurant only once in a day.
  const used = new Set();
  const stops = guide.sights.map((sight) => {
    const food = nearest(
      restaurants.places.filter(
        (place) => !used.has(place.id) && isSuggestable(place) && followsRules(place, rules)
      ),
      sight.coords,
      { limit: 25, maxKm: 2.5 }
    )
      .sort((a, b) => a.km - halalScore(a.place) * KM_PER_POINT - (b.km - halalScore(b.place) * KM_PER_POINT))
      .slice(0, 2);
    food.forEach(({ place }) => used.add(place.id));
    return { sight, food, mosque: nearest(mosques.places, sight.coords, { limit: 1, maxKm: 6 })[0] };
  });

  return (
    <div className="wrap guide">
      <header className="guide__head">
        <div>
          <h1>{guide.title}</h1>
          <p>{guide.summary}</p>
        </div>
        <CityArt scene={guide.id} />
      </header>
      {restaurants.loading || mosques.loading ? (
        <LoadingRows count={3} />
      ) : (
        <ol className="guide__stops">
          {stops.map(({ sight, food, mosque }, index) => {
            const meal = MEALS[index];
            const next = stops[index + 1];
            return (
              <li key={sight.name}>
                <h2>{sight.name}</h2>
                <p>
                  {sight.note}{" "}
                  <a href={mapsUrl(sight)} target="_blank" rel="noopener noreferrer">Map</a>
                </p>
                <h3>{meal.title} nearby</h3>
                {food.length > 0 ? (
                  <ul className="place-lines">
                    {food.map(({ place, km }) => <PlaceLine key={place.id} place={place} km={km} />)}
                  </ul>
                ) : (
                  <p>
                    {rules.length > 0
                      ? "No restaurant here meets your halal rules. "
                      : "We don't list a halal restaurant within 2.5 km. "}
                    <Link to={`/restaurants/${city.country}?area=${encodeURIComponent(city.area)}`}>See all in {city.area}</Link>
                  </p>
                )}
                <p className="guide__prayer">
                  <strong>{meal.prayer[0]}</strong> starts at {formatTime(times[meal.prayer[1]], timeZone)} today.
                  {mosque && (
                    <>
                      {" "}Closest place to pray: <Link to={placePath(mosque.place)}>{mosque.place.name}</Link>, about{" "}
                      {mosque.km.toFixed(1)} km away.
                    </>
                  )}
                </p>
                {next && (
                  <p className="guide__hop">
                    {`${distanceKm(sight.coords, next.sight.coords).toFixed(1)} km to ${next.sight.name}`}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
      <p className="trip-note">
        Food and prayer stops come from our listings and follow your halal rules. Check opening times
        before you set off.
      </p>
    </div>
  );
};

const GuidePage = () => {
  const { cityId } = useParams();
  const guide = GUIDES.find(({ id }) => id === cityId);
  return guide ? <Guide key={guide.id} guide={guide} /> : <NotFound />;
};

export default GuidePage;
