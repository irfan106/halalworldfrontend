import React from "react";
import { Link } from "react-router-dom";
import { COUNTRY_LIST } from "../../lib/countries";

const SiteFooter = () => (
  <footer className="site-footer">
    <div className="wrap site-footer__grid">
      <div className="site-footer__about">
        <p className="site-footer__name">Halal World</p>
        <p>
          Halal restaurants, prayer spaces and food additives for Muslim travellers. Details
          change, so confirm with the place before you rely on them.
        </p>
      </div>
      {["restaurants", "mosques"].map((type) => (
        <nav key={type} aria-label={type === "restaurants" ? "Restaurants" : "Mosques"}>
          <h2>{type === "restaurants" ? "Restaurants" : "Mosques"}</h2>
          <ul>
            {COUNTRY_LIST.map((country) => (
              <li key={country.code}>
                <Link to={`/${type}/${country.code}`}>{country.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
      <nav aria-label="More">
        <h2>More</h2>
        <ul>
          <li><Link to="/numbers">Ingredient checker</Link></li>
          <li><Link to="/about">About</Link></li>
          <li><Link to="/contact?type=correction">Report a mistake</Link></li>
          <li><a href="https://t.me/+DiLXpa9pNHFiN2U1" target="_blank" rel="noopener noreferrer">Telegram channel</a></li>
          <li><a href="mailto:world.halal123@gmail.com">world.halal123@gmail.com</a></li>
        </ul>
      </nav>
    </div>
    <p className="wrap site-footer__legal">© {new Date().getFullYear()} Halal World</p>
  </footer>
);

export default SiteFooter;
