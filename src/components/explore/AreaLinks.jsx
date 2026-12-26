import React from "react";
import { Link } from "react-router-dom";
import { areaName, listPath } from "../../lib/areas";

// Every area with places in it, so each one can be reached by a plain link.
const AreaLinks = ({ type, country, areas, area }) => {
  if (areas.length < 2) return null;
  return (
    <nav className="area-links" aria-labelledby="area-links-title">
      <h2 id="area-links-title">
        {type === "restaurants" ? "Restaurants" : "Places to pray"} by {country.areaLabel.toLowerCase()}
      </h2>
      <div className="pills">
        {areas.map(([name, count]) => (
          <Link key={name} to={listPath(type, country.code, name)} aria-current={name === area ? "page" : undefined}>
            {areaName(name)}
            <span>{count}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default AreaLinks;
