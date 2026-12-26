import React from "react";
import { Link } from "react-router-dom";
import { GUIDES } from "../../data/guides";
import { TripIcon } from "../icons";
import CityArt from "../trip/CityArt";

const TravelSection = () => (
  <section className="wrap home-section" aria-labelledby="travel-title">
    <div className="travel__head">
      <div>
        <h2 id="travel-title">Travel with the day planned</h2>
        <p>Three sights in each city, with halal food and a place to pray near every one.</p>
      </div>
      <Link className="button" to="/trip/route">
        <TripIcon />
        Food along a train route
      </Link>
    </div>
    <ul className="posters">
      {GUIDES.map(({ id, title }) => (
        <li key={id}>
          <CityArt scene={id} />
          <Link to={`/trip/guides/${id}`} aria-label={title}>
            {title.replace("One day in ", "")}
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

export default TravelSection;
