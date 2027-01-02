import React from "react";
import { Link } from "react-router-dom";
import SuggestIcon from "@mui/icons-material/AddLocationAltOutlined";
import ReportIcon from "@mui/icons-material/FlagOutlined";
import "./contribute.css";
import { t } from "../../lib/i18n";

const PINS = [[640, 236], [936, 88], [1040, 236]];
const pinShape = "M0 0C-18-22-26-32-26-46a26 26 0 0 1 52 0C26-32 18-22 0 0Z";

// A street map with one place still to be filled in.
const StreetMap = () => (
  <svg className="contribute__map" viewBox="0 0 1172 320" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <path d="M0 0h1172v320H0Z" fill="#dcebe2" />
    <path d="M1172 150q-120 10-190 90t-150 80h340Z" fill="#bfe0e6" />
    <path d="M668 20h150v84H668ZM500 250h110v70H500Z" fill="#a9cdb7" />
    <g fill="none" stroke="#fff" strokeLinecap="round">
      <path d="M340 130 1172 116M560-10l-60 340M850-10l-30 340M1010-10l-40 250" strokeWidth="16" />
      <path d="M330 236l520-14M650-10l-20 340M740 110l-10 220M400-10l-30 340M850 60l330-20M920 122l-20 120M1090 118l-16 60" strokeWidth="7" />
    </g>
    {PINS.map(([x, y]) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <path d={pinShape} fill="#17633a" />
        <circle cy="-46" r="9" fill="#fff" />
      </g>
    ))}
    <g transform="translate(770 236) scale(1.9)">
      <ellipse rx="13" ry="4" fill="#0f4728" opacity=".25" />
      <path d={pinShape} fill="#f3b61f" />
      <path d="M0-56v20M-10-46h20" stroke="#1c2b23" strokeWidth="4" strokeLinecap="round" />
    </g>
  </svg>
);

const Contribute = ({ className = "wrap home-section" }) => (
  <section className={className} aria-labelledby="contribute-title">
    <div className="contribute">
      <StreetMap />
      <div className="contribute__text">
        <h2 id="contribute-title">{t("Know a place we're missing?")}</h2>
        <p>{t("Put it on the map for the next traveller, or tell us what's out of date.")}</p>
        <div className="contribute__actions">
          <Link className="button button--primary" to="/contact?type=addition">
            <SuggestIcon aria-hidden="true" />
            {t("Suggest a place")}
          </Link>
          <Link className="button" to="/contact?type=correction">
            <ReportIcon aria-hidden="true" />
            {t("Report a mistake")}
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default Contribute;
