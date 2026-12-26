import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import BackIcon from "@mui/icons-material/ArrowBack";
import BookmarkIcon from "@mui/icons-material/BookmarkBorder";
import DirectionsIcon from "@mui/icons-material/DirectionsOutlined";
import { PAGES } from "../../lib/pageMeta";
import { describeOpening } from "../../lib/hours";
import { describeFact, directionsUrl, FACTS, placePath } from "../../lib/places";
import { useSavedPlaces } from "../../lib/savedPlaces";
import usePageTitle from "../../lib/usePageTitle";
import { useWithExtras } from "../../lib/usePlaces";
import PlaceArt from "../explore/PlaceArt";
import { describeKind } from "../explore/PlaceCard";
import { FACT_ICONS, FactIcon } from "../icons";
import "../explore/explore.css";
import "./saved.css";

// The roles are written out because the phone layout turns the rows into grids,
// which makes browsers forget that this is a table.
const ComparePage = () => {
  usePageTitle(PAGES["/saved/compare"].title);
  const [params] = useSearchParams();
  const ids = [...new Set((params.get("ids") || "").split(","))];
  const saved = useWithExtras(useSavedPlaces());
  const places = ids
    .map((id) => saved.find((place) => place.id === id && place.type === "restaurants"))
    .filter(Boolean)
    .slice(0, 3);

  if (places.length < 2) {
    return (
      <div className="wrap notice">
        <h1>Pick two or three places</h1>
        <p>Save the restaurants you're choosing between, then press Compare on each one in your saved list.</p>
        <Link className="button button--primary" to="/saved">
          <BookmarkIcon aria-hidden="true" />
          Go to saved places
        </Link>
      </div>
    );
  }

  const row = (label, Icon, render) => (
    <tr role="row">
      <th scope="row" role="rowheader">
        {Icon && <Icon />}
        {label}
      </th>
      {places.map((place) => (
        <td key={place.id} role="cell">
          {render(place)}
        </td>
      ))}
    </tr>
  );

  // Leaves the row out when none of the places has that detail.
  const optionalRow = (label, value) =>
    places.some(value) &&
    row(label, null, (place) => value(place) || <span className="fact--unknown">Not listed</span>);

  return (
    <div className="wrap compare-page">
      <Link className="icon-link" to="/saved">
        <BackIcon aria-hidden="true" />
        Saved places
      </Link>
      <h1>{places.length === 2 ? "Which of the two?" : "Which of the three?"}</h1>
      <div className="compare" tabIndex={0} role="region" aria-label="Comparison table">
        <table role="table" className={`compare--${places.length}`}>
          <thead>
            <tr role="row">
              <td role="cell" />
              {places.map((place) => (
                <th key={place.id} scope="col" role="columnheader">
                  <PlaceArt place={place} />
                  <Link to={placePath(place)}>{place.name}</Link>
                  <span>{describeKind(place)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FACTS.map((fact) => (
              <React.Fragment key={fact.key}>
                {row(fact.label, FACT_ICONS[fact.key], (place) => {
                  const [label, tone] = describeFact(place, fact);
                  return (
                    <span className={`compare__fact compare__fact--${tone}`}>
                      {tone !== "unknown" && <FactIcon fact={fact.key} value={place.facts[fact.key]} />}
                      {label}
                    </span>
                  );
                })}
              </React.Fragment>
            ))}
            {optionalRow("Certified by", (place) => place.certificate?.by)}
            {optionalRow("Hours", (place) => describeOpening(place)?.text)}
            {optionalRow("Station", (place) => place.station)}
            {row("Address", null, (place) => place.address || place.area)}
            {optionalRow("Seats", (place) => place.seats)}
            {optionalRow("Phone", (place) =>
              place.phone && <a href={`tel:${place.phone.replace(/[^\d+]/g, "")}`}>{place.phone}</a>
            )}
            {row("Get there", null, (place) => (
              <a
                className="button"
                href={directionsUrl(place)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Directions to ${place.name}`}
              >
                <DirectionsIcon aria-hidden="true" />
                Directions
              </a>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComparePage;
