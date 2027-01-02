import React from "react";
import { Link } from "react-router-dom";
import DirectionsIcon from "@mui/icons-material/DirectionsOutlined";
import MapPinIcon from "@mui/icons-material/PlaceOutlined";
import { describeDistance } from "../../lib/geo";
import { describeOpening } from "../../lib/hours";
import { describeFact, directionsUrl, FACTS, placePath } from "../../lib/places";
import { shopMapsUrl } from "../../lib/shops";
import { describeKind } from "../explore/PlaceCard";
import { FactIcon } from "../icons";
import { kindOf } from "./kinds";
import { describeShop } from "../shops/ShopCard";
import { t } from "../../lib/i18n";

const SHOWN_FACTS = FACTS.filter(({ key }) => ["certified", "pork", "alcohol"].includes(key));

export const describeItem = (kind, item) =>
  kind === "shops" ? describeShop(item) : describeKind(item);

export const directionsTo = (kind, item) => (kind === "shops" ? shopMapsUrl(item) : directionsUrl(item));

// What matters most before eating somewhere, or that nobody has said.
export const FoodFacts = ({ place }) => {
  const facts = SHOWN_FACTS.map((fact) => [fact.key, ...describeFact(place, fact)]).filter(
    ([, , tone]) => tone === "good" || tone === "warn"
  );
  return (
    <p className="find-row__facts">
      {facts.map(([key, label, tone]) => (
        <span key={key} className={`fact fact--${tone}`}>
          <FactIcon fact={key} value={place.facts[key]} />
          {label}
        </span>
      ))}
      {facts.length === 0 && t("Nothing said about pork or alcohol. Ask first.")}
    </p>
  );
};

// One line of a list with every kind of place in it.
const PlaceRow = ({ kind, item, km, now, isSelected, onShow }) => {
  const { Icon } = kindOf(kind);
  const opening = describeOpening(item, now);
  return (
    <li className={isSelected ? "find-row find-row--selected" : "find-row"}>
      <span className={`find-icon find-icon--${kind}`}>
        <Icon />
      </span>
      <div className="find-row__text">
        <h3>{kind === "shops" ? item.name : <Link to={placePath(item)}>{item.name}</Link>}</h3>
        <p>{describeItem(kind, item)}</p>
        {(km !== undefined || opening) && (
          <p className="place-card__now">
            {km !== undefined && <strong>{describeDistance(km, item.isApproximate)}</strong>}
            {opening && <span className={opening.open ? "opening opening--open" : "opening"}>{opening.text}</span>}
          </p>
        )}
        {kind === "restaurants" && <FoodFacts place={item} />}
        <p className="find-row__links">
          {onShow && (
            <button type="button" className="text-button" aria-label={t("Show {name} on the map", { name: item.name })} onClick={onShow}>
              <MapPinIcon aria-hidden="true" />
              {t("On the map")}
            </button>
          )}
          <a
            className="icon-link"
            href={directionsTo(kind, item)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("Directions to {name}", { name: item.name })}
          >
            <DirectionsIcon aria-hidden="true" />
            {t("Directions")}
          </a>
        </p>
      </div>
    </li>
  );
};

export default PlaceRow;
