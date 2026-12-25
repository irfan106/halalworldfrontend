import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Drawer } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import SettingsButton from "../settings/SettingsButton";
import { useSavedPlaces } from "../../lib/savedPlaces";
import { readJson } from "../../lib/storage";
import { COUNTRIES } from "../../lib/countries";
import "./layout.css";

const SiteHeader = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const saved = useSavedPlaces();
  const [, section, pathCountry] = useLocation().pathname.split("/");

  // Reopen the last country viewed instead of always starting in Japan.
  const country =
    [pathCountry, readJson("halalworld.country", "")].find((code) => COUNTRIES[code]) || "jp";
  const links = [
    { section: "restaurants", to: `/restaurants/${country}`, label: "Restaurants" },
    { section: "mosques", to: `/mosques/${country}`, label: "Mosques" },
    { section: "shops", to: `/shops/${country}`, label: "Shops" },
    { section: "trip", to: "/trip", label: "Plan a trip" },
    { section: "numbers", to: "/numbers", label: "Ingredient checker" },
  ];
  const renderLink = (link) => (
    <Link
      key={link.section}
      to={link.to}
      className={link.section === section ? "nav-link active" : "nav-link"}
      aria-current={link.section === section ? "page" : undefined}
      onClick={() => setMenuOpen(false)}
    >
      {link.label}
    </Link>
  );

  const savedLink = (
    <NavLink to="/saved" className="nav-link nav-link--saved" onClick={() => setMenuOpen(false)}>
      <BookmarkBorderIcon aria-hidden="true" />
      <span className="nav-link__label">Saved</span>
      {saved.length > 0 && <span className="nav-count">{saved.length}</span>}
    </NavLink>
  );

  return (
    <header className="site-header">
      <div className="wrap site-header__bar">
        <Link to="/" className="site-logo">
          <img src="/logo-full.svg" alt="Halal World home" />
        </Link>

        <nav className="site-nav" aria-label="Main">
          {links.map(renderLink)}
        </nav>

        <div className="site-header__end">
          <SettingsButton />
          {savedLink}
          <Link to="/contact?type=addition" className="button site-header__suggest">
            Suggest a place
          </Link>
          <button
            type="button"
            className="menu-button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      <Drawer anchor="right" open={menuOpen} onClose={() => setMenuOpen(false)}>
        <nav className="mobile-menu" aria-label="Mobile">
          <button
            type="button"
            className="menu-button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <CloseIcon />
          </button>
          {links.map(renderLink)}
          {savedLink}
          <Link
            to="/contact?type=addition"
            className="button button--primary"
            onClick={() => setMenuOpen(false)}
          >
            Suggest a place
          </Link>
        </nav>
      </Drawer>
    </header>
  );
};

export default SiteHeader;
