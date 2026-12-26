import React from "react";
import { CITIES } from "../../data/cities";
import { describeWait, localDay } from "../../lib/localDay";
import useNow from "../../lib/useNow";

// Where to work out the times for: the chosen area's city, else any mosque in
// that area, else the country's main city.
const pickSpot = (country, area, places) => {
  const cities = CITIES.filter((city) => city.country === country);
  if (!area) return cities[0];
  const city = cities.find((item) => item.area === area);
  if (city) return city;
  const place = places.find((item) => item.area === area && item.coords);
  return place && { name: area, country, area, coords: place.coords };
};

const PrayerTimes = ({ country, area, places }) => {
  const now = useNow();
  const spot = pickSpot(country, area, places);
  if (!spot) return null;
  const { prayers, next, clock } = localDay(spot, now);

  return (
    <section className="times" aria-label={`Prayer times in ${spot.name}`}>
      <div className="times__next">
        <h2>
          {next.name} {next.isTomorrow ? "tomorrow at" : "at"} {next.time}
        </h2>
        <p>{`In ${describeWait(next.minutes)}. It's ${clock} in ${spot.name}.`}</p>
        <p>Mosques can differ by a few minutes.</p>
      </div>
      <ol>
        {prayers.map(({ name, time, isPast }) => {
          const isNext = !next.isTomorrow && name === next.name;
          return (
            <li key={name} className={isNext ? "is-next" : isPast ? "is-past" : undefined}>
              <span>{name}</span>
              <strong>{time}</strong>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default PrayerTimes;
