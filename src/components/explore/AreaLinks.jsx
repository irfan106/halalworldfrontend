import React from "react";
import { Link } from "react-router-dom";
import { areaName, listPath } from "../../lib/areas";

// Every area and town with places in it, so each one can be reached by a plain link.
const AreaLinks = ({ type, country, areas, towns, area }) => {
  const noun = type === "restaurants" ? "Restaurants" : "Places to pray";
  const groups = [
    { key: "towns", title: `${noun} by city or district`, links: towns },
    { key: "areas", title: `${noun} by ${country.areaLabel.toLowerCase()}`, links: areas.length > 1 ? areas : [] },
  ].filter(({ links }) => links.length > 0);
  return groups.map(({ key, title, links }) => (
    <nav key={key} className="area-links" aria-labelledby={`area-links-${key}`}>
      <h2 id={`area-links-${key}`}>{title}</h2>
      <div className="pills">
        {links.map(([name, count]) => (
          <Link key={name} to={listPath(type, country.code, name)} aria-current={name === area ? "page" : undefined}>
            {areaName(name)}
            <span>{count}</span>
          </Link>
        ))}
      </div>
    </nav>
  ));
};

export default AreaLinks;
