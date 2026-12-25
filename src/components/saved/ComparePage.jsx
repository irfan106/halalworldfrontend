import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { describeOpening } from "../../lib/hours";
import { describeFact, directionsUrl, FACTS, placePath } from "../../lib/places";
import { useSavedPlaces } from "../../lib/savedPlaces";
import usePageTitle from "../../lib/usePageTitle";
import { useWithExtras } from "../../lib/usePlaces";
import { FACT_ICONS, FactIcon } from "../icons";
import "../explore/explore.css";
import "./saved.css";

const ComparePage = () => {
  usePageTitle("Compare places");
  const [params] = useSearchParams();
  const ids = (params.get("ids") || "").split(",");
  const saved = useWithExtras(useSavedPlaces());
  const places = ids.map((id) => saved.find((place) => place.id === id)).filter(Boolean).slice(0, 3);

  if (places.length < 2) {
    return (
      <div className="wrap notice">
        <h1>Pick two or three places</h1>
        <p>Save the restaurants you're choosing between, then tick them on your saved list to compare them.</p>
        <Link className="button button--primary" to="/saved">
          Go to saved places
        </Link>
      </div>
    );
  }

  const row = (label, Icon, render) => (
    <tr>
      <th scope="row">
        {Icon && <Icon />}
        {label}
      </th>
      {places.map((place) => (
        <td key={place.id}>{render(place)}</td>
      ))}
    </tr>
  );

  // Leaves the row out when none of the places has that detail.
  const optionalRow = (label, value) =>
    places.some(value) &&
    row(label, null, (place) => value(place) || <span className="fact--unknown">Not listed</span>);

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Compare places</h1>
        <p>
          <Link to="/saved">Back to saved places</Link>
        </p>
      </header>
      <div className="compare" tabIndex={0} role="region" aria-label="Comparison table">
        <table>
          <thead>
            <tr>
              <td />
              {places.map((place) => (
                <th key={place.id} scope="col">
                  <Link to={placePath(place)}>{place.name}</Link>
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
                    <span className={`fact fact--${tone}`}>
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
            {row("Go", null, (place) => (
              <a className="button" href={directionsUrl(place)} target="_blank" rel="noopener noreferrer">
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
