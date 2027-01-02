import React from "react";
import { CITIES } from "../../data/cities";
import { findTown, isInArea } from "../../lib/areas";
import { describeWait, localDay } from "../../lib/localDay";
import useNow from "../../lib/useNow";
import { t } from "../../lib/i18n";

// Where to work out the times for: the chosen area's city, else any mosque in
// that area, else the country's main city.
const pickSpot = (country, area, places) => {
  const cities = CITIES.filter((city) => city.country === country);
  if (!area) return cities[0];
  const town = findTown(country, area);
  const city = cities.find((item) => item.name === area || item.area === (town?.isDistrict ? town.area : area));
  if (city) return city;
  const place = places.find((item) => isInArea(item, area) && item.coords);
  return place && { name: area, country, area, coords: place.coords };
};

const PrayerTimes = ({ country, area, places, loading }) => {
  const now = useNow();
  const known = pickSpot(country, area, places);
  // Keeps its place in the page until the spot is known.
  const isWaiting = !known && loading;
  const spot = known || (isWaiting && pickSpot(country));
  if (!spot) return null;
  const { prayers, next, clock } = localDay(spot, now);

  return (
    <section
      className="times"
      aria-label={t("Prayer times in {name}", { name: spot.name })}
      style={isWaiting ? { visibility: "hidden" } : undefined}
    >
      <div className="times__next">
        <h2>
          {t(next.isTomorrow ? "{name} tomorrow at {time}" : "{name} at {time}", next)}
        </h2>
        <p>{t("In {wait}. It's {clock} in {name}.", { wait: describeWait(next.minutes), clock, name: spot.name })}</p>
        <p>{t("Mosques can differ by a few minutes.")}</p>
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
