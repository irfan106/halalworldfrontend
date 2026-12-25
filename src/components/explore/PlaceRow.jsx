import React, { useState } from "react";
import { Link } from "react-router-dom";
import { describeDistance } from "../../lib/geo";
import { describeOpening } from "../../lib/hours";
import { describeFact, FACTS } from "../../lib/places";
import { FactIcon } from "../icons";
import SaveButton from "./SaveButton";

// Only facts that help someone choose are listed here. The full set, including
// what isn't known, is in the details.
const rowFacts = (place) =>
  FACTS.map((fact) => ({ key: fact.key, text: describeFact(place, fact) })).filter(
    ({ key, text: [, tone] }) => tone === "good" || tone === "warn" || (key === "certified" && tone === "neutral")
  );

const PlaceRow = ({ place, to, linkProps, selected, km, children }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const isRestaurant = place.type === "restaurants";
  const facts = isRestaurant ? rowFacts(place) : [];
  const opening = describeOpening(place);

  return (
    <li className={selected ? "place-row place-row--selected" : "place-row"}>
      <div className="place-row__text">
        <h3>
          <Link to={to} {...linkProps} aria-current={selected ? "true" : undefined}>
            {place.name}
          </Link>
          {place.localName && <span className="place-row__local">{place.localName}</span>}
        </h3>
        <p className="place-row__where">
          {km !== undefined && <strong>{describeDistance(km, place.isApproximate)}</strong>}
          <span>{place.station || place.address || place.area}</span>
        </p>
        {opening && (
          <p className={opening.open ? "opening opening--open" : "opening"}>{opening.text}</p>
        )}
        {isRestaurant &&
          (facts.length > 0 ? (
            <ul className="facts-inline">
              {facts.map(({ key, text: [label, tone] }) => (
                <li key={key} className={`fact fact--${tone}`}>
                  <FactIcon fact={key} value={place.facts[key]} />
                  {label}
                </li>
              ))}
            </ul>
          ) : (
            <p className="place-row__unknown">No halal details given, ask before ordering</p>
          ))}
        {children}
      </div>
      {place.image && !imageFailed && (
        <img
          className="place-row__image"
          src={place.image}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      )}
      <SaveButton place={place} compact />
    </li>
  );
};

export default PlaceRow;
