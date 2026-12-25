import React from "react";
import { Link } from "react-router-dom";
import { COUNTRY_LIST } from "../../lib/countries";
import { placePath } from "../../lib/places";
import { useSavedPlaces } from "../../lib/savedPlaces";
import usePageTitle from "../../lib/usePageTitle";
import PlaceRow from "../explore/PlaceRow";
import "../explore/explore.css";

const SavedPage = () => {
  usePageTitle("Saved places");
  const saved = useSavedPlaces();

  if (saved.length === 0) {
    return (
      <div className="wrap notice">
        <h1>No saved places yet</h1>
        <p>
          Tap the bookmark on any restaurant or mosque to keep it here for your trip. Saved places stay
          on this device, so there's no account to create.
        </p>
        <Link className="button button--primary" to="/restaurants">
          Browse restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Saved places</h1>
        <p>Kept on this device only. Clearing your browser data removes them.</p>
      </header>
      {COUNTRY_LIST.map((country) => {
        const places = saved.filter((place) => place.country === country.code);
        if (places.length === 0) return null;
        return (
          <section key={country.code} className="saved-group">
            <h2>{country.name}</h2>
            <ul className="place-list">
              {places.map((place) => (
                <PlaceRow key={place.id} place={place} to={placePath(place)} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
};

export default SavedPage;
