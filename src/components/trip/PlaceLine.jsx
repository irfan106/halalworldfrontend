import React from "react";
import { Link } from "react-router-dom";
import { describeDistance } from "../../lib/geo";
import { describeOpening } from "../../lib/hours";
import { placePath } from "../../lib/places";
import { CertifiedIcon, MuslimMenuIcon, PorkIcon } from "../icons";

// The one reason that best explains why a restaurant is suggested.
const mainReason = ({ facts }) => {
  if (facts.certified === "yes") return [CertifiedIcon, "Halal certified"];
  if (facts.muslimMenu === "yes") return [MuslimMenuIcon, "Muslim menu"];
  return [PorkIcon, "No pork or alcohol"];
};

export const PlaceLine = ({ place, km }) => {
  const opening = describeOpening(place);
  const [Icon, reason] = place.type === "restaurants" ? mainReason(place) : [];
  return (
    <li>
      <Link to={placePath(place)}>{place.name}</Link>
      <span className="place-lines__facts">
        {reason && (
          <span className="fact fact--good">
            <Icon slash={Icon === PorkIcon} />
            {reason}
          </span>
        )}
        {km !== undefined && <span>{describeDistance(km, place.isApproximate)}</span>}
        {opening && <span className={opening.open ? "opening opening--open" : "opening"}>{opening.text}</span>}
      </span>
    </li>
  );
};
