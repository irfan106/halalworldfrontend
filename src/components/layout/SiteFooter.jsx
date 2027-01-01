import React from "react";
import { Link } from "react-router-dom";
import MailIcon from "@mui/icons-material/MailOutline";
import TelegramIcon from "@mui/icons-material/Telegram";
import { COUNTRY_LIST } from "../../lib/countries";
import { EMAIL } from "../../lib/message";
import { CountryScene } from "../home/HeroScene";
import { NAV_GROUPS } from "./navigation";

// The same groups as the header, then Halal World itself. Three links each.
const COLUMNS = [
  ...NAV_GROUPS.map(({ id, label, items }) => ({ id, label, links: items.slice(0, 3).map(({ title, to }) => [title, to]) })),
  {
    id: "about",
    label: "Halal World",
    links: [
      ["About", "/about"],
      ["Suggest a place", "/contact?type=addition"],
      ["Report a mistake", "/contact?type=correction"],
    ],
  },
];

const SiteFooter = () => (
  <footer className="site-footer">
    <nav className="footer-lands" aria-label="Restaurants by country">
      <div className="wrap">
        {COUNTRY_LIST.map(({ code, name }) => (
          <Link key={code} to={`/restaurants/${code}`} aria-label={`Restaurants in ${name}`}>
            <span className="footer-lands__scene">
              <CountryScene country={code} centred />
            </span>
            <span className="footer-lands__name">
              <span className="footer-lands__what">Restaurants in </span>
              {name}
            </span>
          </Link>
        ))}
      </div>
    </nav>

    <div className="site-footer__main">
      <div className="wrap site-footer__top">
        <div className="site-footer__brand">
          <img className="site-footer__logo" src="/stamp-light.svg" alt="Halal World: eat, pray, travel" width="148" height="148" />
          <p>Halal food and a place to pray, wherever you land.</p>
          <div className="site-footer__contact">
            <a href="https://t.me/+DiLXpa9pNHFiN2U1" target="_blank" rel="noopener noreferrer">
              <TelegramIcon aria-hidden="true" />
              Telegram
            </a>
            <a href={`mailto:${EMAIL}`}>
              <MailIcon aria-hidden="true" />
              Email us
            </a>
          </div>
        </div>
        {COLUMNS.map(({ id, label, links }) => (
          <nav key={id} aria-labelledby={`footer-${id}`}>
            <h2 id={`footer-${id}`}>{label}</h2>
            <ul>
              {links.map(([title, to]) => (
                <li key={to}>
                  <Link to={to}>{title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="wrap">
        <div className="site-footer__bottom">
          <p>Details change, so confirm with the place before you rely on them.</p>
          <p>
            © {new Date().getFullYear()} Halal World. Locations, opening hours and shops ©{" "}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
              OpenStreetMap contributors
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  </footer>
);

export default SiteFooter;
