import React, { useState } from "react";
import { Link } from "react-router-dom";
import CheckIcon from "@mui/icons-material/Check";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";
import RemoveIcon from "@mui/icons-material/Remove";
import { describeFact, FACTS } from "../../lib/places";
import SaveButton from "./SaveButton";

export const FACT_ICONS = {
  good: CheckIcon,
  warn: PriorityHighIcon,
  neutral: RemoveIcon,
};

// Only facts that help someone choose are listed here. The full set, including
// what isn't known, is in the details.
const rowFacts = (place) =>
  FACTS.map((fact) => ({ key: fact.key, text: describeFact(place, fact) })).filter(
    ({ key, text: [, tone] }) => tone === "good" || tone === "warn" || (key === "certified" && tone === "neutral")
  );

const PlaceRow = ({ place, to, linkProps, selected }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const facts = place.type === "restaurants" ? rowFacts(place) : [];

  return (
    <li className={selected ? "place-row place-row--selected" : "place-row"}>
      <div className="place-row__text">
        <h3>
          <Link to={to} {...linkProps} aria-current={selected ? "true" : undefined}>
            {place.name}
          </Link>
          {place.localName && <span className="place-row__local">{place.localName}</span>}
        </h3>
        <p className="place-row__where">{place.station || place.address || place.area}</p>
        {place.type === "restaurants" &&
          (facts.length > 0 ? (
            <ul className="facts-inline">
              {facts.map(({ key, text: [label, tone] }) => {
                const Icon = FACT_ICONS[tone];
                return (
                  <li key={key} className={`fact fact--${tone}`}>
                    <Icon aria-hidden="true" />
                    {label}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="place-row__unknown">No halal details given, ask before ordering</p>
          ))}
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
