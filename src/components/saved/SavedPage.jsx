import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { COUNTRY_LIST } from "../../lib/countries";
import { placePath } from "../../lib/places";
import { useSavedPlaces } from "../../lib/savedPlaces";
import usePageTitle from "../../lib/usePageTitle";
import { useWithExtras } from "../../lib/usePlaces";
import PlaceRow from "../explore/PlaceRow";
import "../explore/explore.css";
import "./saved.css";

const MAX_COMPARE = 3;

const SavedPage = () => {
  usePageTitle("Saved places");
  const navigate = useNavigate();
  const saved = useWithExtras(useSavedPlaces());
  const [picked, setPicked] = useState([]);
  const restaurants = saved.filter((place) => place.type === "restaurants");
  const chosen = picked.filter((id) => restaurants.some((place) => place.id === id));

  const toggle = (id) =>
    setPicked((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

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
        <p>
          Kept on this device only. Clearing your browser data removes them.
          {restaurants.length > 1 && " Tick two or three restaurants to compare them side by side."}
        </p>
      </header>
      {COUNTRY_LIST.map((country) => {
        const places = saved.filter((place) => place.country === country.code);
        if (places.length === 0) return null;
        return (
          <section key={country.code} className="saved-group">
            <h2>{country.name}</h2>
            <ul className="place-list">
              {places.map((place) => (
                <PlaceRow key={place.id} place={place} to={placePath(place)}>
                  {place.type === "restaurants" && restaurants.length > 1 && (
                    <label className="compare-tick">
                      <input
                        type="checkbox"
                        checked={chosen.includes(place.id)}
                        disabled={!chosen.includes(place.id) && chosen.length >= MAX_COMPARE}
                        onChange={() => toggle(place.id)}
                      />
                      Compare
                    </label>
                  )}
                </PlaceRow>
              ))}
            </ul>
          </section>
        );
      })}
      {chosen.length > 0 && (
        <div className="compare-bar">
          <p role="status">
            {chosen.length === 1 ? "Pick one more to compare" : `${chosen.length} restaurants picked`}
          </p>
          <button
            type="button"
            className="button button--primary"
            disabled={chosen.length < 2}
            onClick={() => navigate(`/saved/compare?ids=${chosen.join(",")}`)}
          >
            Compare
          </button>
        </div>
      )}
    </div>
  );
};

export default SavedPage;
