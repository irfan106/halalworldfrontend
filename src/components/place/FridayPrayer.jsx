import React from "react";
import { timeZoneOf } from "../../lib/hours";
import { isMosque } from "../../lib/places";
import { dateAt, defaultMethod, formatTime, nextFriday, prayerTimes } from "../../lib/prayer";
import { ParkingIcon, WomenIcon, WuduIcon, FridayIcon } from "../icons";

const ROWS = [
  ["time", "Prayer time", FridayIcon],
  ["women", "Women's area", WomenIcon],
  ["wudu", "Wudu area", WuduIcon],
  ["parking", "Parking", ParkingIcon],
];

// Shows only what is known. Prayer rooms in shops and hotels rarely hold Friday
// prayer, so without details they get no section at all.
const FridayPrayer = ({ place }) => {
  const details = place.friday || {};
  const known = ROWS.filter(([key]) => details[key]);
  const timeZone = timeZoneOf(place);
  const dhuhr =
    !details.time &&
    isMosque(place) &&
    place.coords &&
    formatTime(
      prayerTimes(place.coords, nextFriday(dateAt(timeZone)), defaultMethod(place.country)).dhuhr,
      timeZone
    );
  if (known.length === 0 && !dhuhr) return null;

  return (
    <section className="friday">
      <h3>Friday prayer</h3>
      {known.length > 0 && (
        <dl className="fact-table">
          {known.map(([key, label, Icon]) => (
            <div key={key}>
              <dt>
                <Icon />
                {label}
              </dt>
              <dd>{details[key]}</dd>
            </div>
          ))}
        </dl>
      )}
      {dhuhr && (
        <p>
          Dhuhr starts at <strong>{dhuhr}</strong> this Friday. Ask the mosque when the sermon begins.
        </p>
      )}
      {details.source && (
        <p>
          From{" "}
          <a href={details.source} target="_blank" rel="noopener noreferrer">
            {details.sourceName}
          </a>
          , checked {details.checked}.
        </p>
      )}
    </section>
  );
};

export default FridayPrayer;
