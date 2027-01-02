import React from "react";
import { Link } from "react-router-dom";
import { GUIDES } from "../../data/guides";
import { TripIcon } from "../icons";
import CityArt from "../trip/CityArt";
import { t } from "../../lib/i18n";

const TravelSection = () => (
  <section className="wrap home-section" aria-labelledby="travel-title">
    <div className="travel__head">
      <div>
        <h2 id="travel-title">{t("Travel with the day planned")}</h2>
        <p>{t("Three sights in each city, with halal food and a place to pray near every one.")}</p>
      </div>
      <Link className="button" to="/trip/route">
        <TripIcon />
        {t("Food along a train route")}
      </Link>
    </div>
    <ul className="posters">
      {GUIDES.map(({ id, title }) => (
        <li key={id}>
          <CityArt scene={id} />
          <Link to={`/trip/guides/${id}`} aria-label={t("One day in {name}", { name: title.replace("One day in ", "") })}>
            {title.replace("One day in ", "")}
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

export default TravelSection;
