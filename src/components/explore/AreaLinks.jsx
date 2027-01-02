import React from "react";
import { Link } from "react-router-dom";
import { areaLabel, listPath } from "../../lib/areas";
import { t } from "../../lib/i18n";

// Every area and town with places in it, so each one can be reached by a plain link.
const AreaLinks = ({ type, country, areas, towns, area }) => {
  const isFood = type === "restaurants";
  const byCity = isFood ? t("Restaurants by city or district") : t("Places to pray by city or district");
  const byArea = isFood
    ? t("Restaurants by {area}", { area: country.areaLabel.toLowerCase() })
    : t("Places to pray by {area}", { area: country.areaLabel.toLowerCase() });
  const groups = [
    { key: "towns", title: byCity, links: towns },
    { key: "areas", title: byArea, links: areas.length > 1 ? areas : [] },
  ].filter(({ links }) => links.length > 0);
  return groups.map(({ key, title, links }) => (
    <nav key={key} className="area-links" aria-labelledby={`area-links-${key}`}>
      <h2 id={`area-links-${key}`}>{title}</h2>
      <div className="pills">
        {links.map(([name, count]) => (
          <Link key={name} to={listPath(type, country.code, name)} aria-current={name === area ? "page" : undefined}>
            {areaLabel(name)}
            <span>{count}</span>
          </Link>
        ))}
      </div>
    </nav>
  ));
};

export default AreaLinks;
