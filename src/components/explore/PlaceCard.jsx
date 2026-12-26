import React from "react";
import { Link } from "react-router-dom";
import DirectionsIcon from "@mui/icons-material/DirectionsOutlined";
import { describeDistance } from "../../lib/geo";
import { describeOpening } from "../../lib/hours";
import { describeFact, directionsUrl, FACTS, shortAddress } from "../../lib/places";
import { prayerKind } from "../../lib/prayerPlaces";
import { FactIcon } from "../icons";
import PlaceArt from "./PlaceArt";
import PrayerArt, { prayerBackdrop } from "./PrayerArt";
import SaveButton from "./SaveButton";
import "./place-card.css";

const [CERTIFIED, ...OTHER_FACTS] = FACTS;

const describePrayerPlace = (place) => {
  const { key, one } = prayerKind(place);
  return key === "other" ? "Prayer room" : one[0].toUpperCase() + one.slice(1);
};

export const describeKind = (place) => {
  if (place.type === "mosques") return [describePrayerPlace(place), place.area].filter(Boolean).join(", ");
  const food = place.foods?.[0]?.label;
  if (!food) return place.area;
  return place.area ? `${food} in ${place.area}` : food;
};

const Status = ({ place }) => {
  if (place.type === "mosques") {
    return (
      <p className="place-card__status place-card__status--yes">
        <span>{describePrayerPlace(place)}</span>
        <a href={directionsUrl(place)} target="_blank" rel="noopener noreferrer" aria-label={`Directions to ${place.name}`}>
          <DirectionsIcon aria-hidden="true" />
          Directions
        </a>
      </p>
    );
  }
  const { certified } = place.facts;
  return (
    <p className={certified === "yes" ? "place-card__status place-card__status--yes" : "place-card__status"}>
      <FactIcon fact="certified" value={certified} />
      {{ unknown: "Certification not stated", mixed: "Certification unclear" }[certified] || describeFact(place, CERTIFIED)[0]}
    </p>
  );
};

// One card for every place: what it is, where, what's served, and the
// certificate always on the bottom edge. `hoursNote` replaces whether it's open now,
// and `children` can add a control of the page's own.
const PlaceCard = ({ place, to, linkProps, km, withArt, hoursNote, children }) => {
  const isRestaurant = place.type === "restaurants";
  const opening = hoursNote ? { text: hoursNote } : describeOpening(place);
  const facts = isRestaurant
    ? OTHER_FACTS.map((fact) => [fact.key, ...describeFact(place, fact)]).filter(
        ([, , tone]) => tone === "good" || tone === "warn"
      )
    : [];

  return (
    <li className={`place-card${withArt ? " place-card--art" : ""}${isRestaurant ? "" : " place-card--mosque"}`}>
      {withArt && <PlaceArt place={place} />}
      <div className="place-card__head">
        {!isRestaurant && (
          <span className="place-card__kind" style={{ background: prayerBackdrop(prayerKind(place).key) }}>
            <PrayerArt kind={prayerKind(place).key} />
          </span>
        )}
        <div>
          <h3>
            <Link to={to} {...linkProps}>{place.name}</Link>
          </h3>
          <p>{isRestaurant ? describeKind(place) : shortAddress(place)}</p>
          {(km !== undefined || opening) && (
            <p className="place-card__now">
              {km !== undefined && <strong>{describeDistance(km, place.isApproximate)}</strong>}
              {opening && <span className={opening.open ? "opening opening--open" : "opening"}>{opening.text}</span>}
            </p>
          )}
        </div>
        <SaveButton place={place} compact />
      </div>
      {isRestaurant && (
        <ul>
          {facts.map(([key, label, tone]) => (
            <li key={key} className={`fact fact--${tone}`}>
              <FactIcon fact={key} value={place.facts[key]} />
              {label}
            </li>
          ))}
          {facts.length === 0 && <li className="place-card__unknown">Nothing said about pork or alcohol. Ask first.</li>}
        </ul>
      )}
      <Status place={place} />
      {children}
    </li>
  );
};

export const LoadingCards = ({ count, label, withArt }) => (
  <div className="place-cards" role="status">
    <span className="visually-hidden">{label}</span>
    {Array.from({ length: count }, (_, index) => (
      <div
        key={index}
        className={withArt ? "place-card place-card--art place-card--loading" : "place-card place-card--loading"}
        aria-hidden="true"
      />
    ))}
  </div>
);

export default PlaceCard;
