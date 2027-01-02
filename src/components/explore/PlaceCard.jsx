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
import { t } from "../../lib/i18n";

const [CERTIFIED, ...OTHER_FACTS] = FACTS;

const describePrayerPlace = (place) => {
  const { key, one } = prayerKind(place);
  return key === "other" ? t("Prayer room") : t(one[0].toUpperCase() + one.slice(1));
};

export const describeKind = (place) => {
  if (place.type === "mosques") return [describePrayerPlace(place), place.area].filter(Boolean).join(", ");
  const food = place.foods?.[0]?.label;
  if (!food) return place.area;
  return place.area ? t("{kind} in {area}", { kind: t(food), area: place.area }) : t(food);
};

const Status = ({ place }) => {
  if (place.type === "mosques") {
    return (
      <p className="place-card__status place-card__status--yes">
        <span>{describePrayerPlace(place)}</span>
        <a href={directionsUrl(place)} target="_blank" rel="noopener noreferrer" aria-label={t("Directions to {name}", { name: place.name })}>
          <DirectionsIcon aria-hidden="true" />
          {t("Directions")}
        </a>
      </p>
    );
  }
  const { certified } = place.facts;
  return (
    <p className={certified === "yes" ? "place-card__status place-card__status--yes" : "place-card__status"}>
      <FactIcon fact="certified" value={certified} />
      {{ unknown: t("Certification not stated"), mixed: t("Certification unclear") }[certified] || describeFact(place, CERTIFIED)[0]}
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
          {facts.length === 0 && <li className="place-card__unknown">{t("Nothing said about pork or alcohol. Ask first.")}</li>}
        </ul>
      )}
      <Status place={place} />
      {children}
    </li>
  );
};

// The outline of a card, so the real ones replace it without a jump. `kind` is
// what's on its way: "restaurant", "mosque", "shop" or "additive".
export const LoadingCards = ({ count, label, withArt, kind = "restaurant" }) => (
  <div className={kind === "additive" ? "place-cards additive-cards" : "place-cards"} role={label ? "status" : undefined}>
    {label && <span className="visually-hidden">{label}</span>}
    {Array.from({ length: count }, (_, index) => (
      <div
        key={index}
        className={`place-card place-card--loading place-card--${kind}${withArt ? " place-card--art" : ""}`}
        aria-hidden="true"
      >
        {withArt && <div className="place-art" />}
        <div className="place-card__head">
          {kind === "mosque" && <span className="place-card__kind" />}
          <div>
            <span className="bone bone--name" style={{ width: `${78 - (index % 3) * 12}%` }} />
            <span className="bone" style={{ width: `${46 + (index % 2) * 12}%` }} />
          </div>
        </div>
        {kind === "restaurant" && (
          <ul>
            {[0, 1, 2, 3].map((item) => <li key={item} className="bone" />)}
          </ul>
        )}
        <div className="place-card__status">
          <span className="bone" />
        </div>
      </div>
    ))}
  </div>
);

export default PlaceCard;
