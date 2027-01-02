import React from "react";
import { timeZoneOf } from "../../lib/hours";
import { isMosque } from "../../lib/places";
import { dateAt, defaultMethod, formatTime, nextFriday, prayerTimes } from "../../lib/prayer";
import { ParkingIcon, WomenIcon, WuduIcon, FridayIcon } from "../icons";
import { t, tx } from "../../lib/i18n";

const ROWS = [
  ["time", t("Prayer time"), FridayIcon],
  ["women", t("Women's area"), WomenIcon],
  ["wudu", t("Wudu area"), WuduIcon],
  ["parking", t("Parking"), ParkingIcon],
];

// Shows only what is known. Prayer rooms in shops and hotels rarely hold Friday
// prayer, so without details they get no section at all.
const FridayPrayer = ({ place, Heading = "h3" }) => {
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
      <Heading>{t("Friday prayer")}</Heading>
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
          {tx("Dhuhr starts at <b>{dhuhr}</b> this Friday. Ask the mosque when the sermon begins.", {
            b: (words) => <strong key="b">{words}</strong>,
          }, { dhuhr })}
        </p>
      )}
      {details.source && (
        <p>
          {tx("From <a>{name}</a>, checked {checked}.", {
            a: (words) => (
              <a key="a" href={details.source} target="_blank" rel="noopener noreferrer">{words}</a>
            ),
          }, { name: details.sourceName, checked: details.checked })}
        </p>
      )}
    </section>
  );
};

export default FridayPrayer;
