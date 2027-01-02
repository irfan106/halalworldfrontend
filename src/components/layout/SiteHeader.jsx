import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Drawer } from "@mui/material";
import NearMeIcon from "@mui/icons-material/NearMeOutlined";
import SearchIcon from "@mui/icons-material/Search";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import ChevronIcon from "@mui/icons-material/ExpandMore";
import SuggestIcon from "@mui/icons-material/AddLocationAltOutlined";
import { InstallButton } from "../home/InstallApp";
import SettingsButton from "../settings/SettingsButton";
import { useSavedPlaces } from "../../lib/savedPlaces";
import { groupForPath, NAV_GROUPS } from "./navigation";
import "./layout.css";
import { LANGUAGE, t } from "../../lib/i18n";

const isCurrent = (to, { pathname, search, hash }) =>
  to === (/[?#]/.test(to) ? pathname + search + hash : pathname) ? "page" : undefined;

// Closed panels stay in the page, hidden, because search engines follow their links.
const NavPanel = ({ group, isOpen, location, onChoose }) => (
  <div className="nav-panel" id={`nav-${group.id}`} hidden={!isOpen}>
    <ul className="wrap nav-panel__items">
      {group.items.map(({ title, text, to, Icon, links }) => (
        <li key={to}>
          <span className="nav-panel__icon">
            <Icon />
          </span>
          <div>
            <Link className="nav-panel__title" to={to} aria-current={isCurrent(to, location)} onClick={onChoose}>
              {title}
            </Link>
            <p>{text}</p>
          </div>
          <ul className="nav-panel__links" aria-label={title}>
            {links.map(([label, path]) => (
              <li key={path}>
                <Link to={path} aria-current={isCurrent(path, location)} onClick={onChoose}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  </div>
);

const MainNav = () => {
  const [openId, setOpenId] = useState(null);
  const location = useLocation();
  const nav = useRef(null);
  const close = () => setOpenId(null);

  useEffect(close, [location]);

  useEffect(() => {
    if (!openId) return undefined;
    const closeOutside = (event) => !nav.current.contains(event.target) && close();
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      close();
      nav.current.querySelector('[aria-expanded="true"]')?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openId]);

  return (
    <>
      <nav
        ref={nav}
        className="site-nav"
        aria-label={t("Main")}
        onBlur={({ relatedTarget }) => relatedTarget && !nav.current.contains(relatedTarget) && close()}
      >
        {NAV_GROUPS.map((group) => {
          const isOpen = openId === group.id;
          // While a panel is open, only its own word is highlighted.
          const isActive = !openId && groupForPath(location.pathname) === group.id;
          return (
            <React.Fragment key={group.id}>
              <button
                type="button"
                className={isActive ? "site-nav__group active" : "site-nav__group"}
                aria-expanded={isOpen}
                aria-controls={`nav-${group.id}`}
                onClick={() => setOpenId(isOpen ? null : group.id)}
              >
                {group.label}
                <ChevronIcon aria-hidden="true" />
              </button>
              <NavPanel group={group} isOpen={isOpen} location={location} onChoose={close} />
            </React.Fragment>
          );
        })}
        <Link
          to="/near"
          className={!openId && location.pathname === "/near" ? "site-nav__group site-nav__link active" : "site-nav__group site-nav__link"}
          aria-current={location.pathname === "/near" ? "page" : undefined}
        >
          {t("Near me")}
        </Link>
      </nav>
      {openId && <div className="nav-scrim" />}
    </>
  );
};

const SiteHeader = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const saved = useSavedPlaces();
  const location = useLocation();
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="wrap site-header__bar">
        <Link to="/" className="site-logo">
          <img src="/logo-full.svg" alt={t("Halal World home")} />
        </Link>

        <MainNav />

        <div className="site-header__end">
          <NavLink to="/search" className="nav-link">
            <SearchIcon aria-hidden="true" />
            <span>{t("Search")}</span>
          </NavLink>
          <SettingsButton className="nav-link nav-link--rules" />
          <NavLink to="/saved" className="nav-link">
            <BookmarkBorderIcon aria-hidden="true" />
            <span>{t("Saved")}</span>
            {saved.length > 0 && <span className="nav-count">{saved.length}</span>}
          </NavLink>
          <button
            type="button"
            className="nav-link nav-link--menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <MenuIcon aria-hidden="true" />
            <span>{t("Menu")}</span>
          </button>
          <Link to="/contact?type=addition" className="button site-header__suggest">
            <SuggestIcon aria-hidden="true" />
            {t("Suggest a place")}
          </Link>
        </div>
      </div>

      <Drawer anchor={LANGUAGE.isRightToLeft ? "left" : "right"} open={menuOpen} onClose={closeMenu}>
        <nav className="mobile-menu" aria-label={t("Mobile")}>
          <button type="button" className="menu-button" aria-label={t("Close menu")} onClick={closeMenu}>
            <CloseIcon />
          </button>
          <section className="mobile-menu__first">
            <Link to="/near" aria-current={isCurrent("/near", location)} onClick={closeMenu}>
              <NearMeIcon aria-hidden="true" />
              {t("Near me")}
            </Link>
            <SettingsButton className="mobile-menu__rules" />
            <InstallButton className="mobile-menu__install" onChoose={closeMenu} />
          </section>
          {NAV_GROUPS.map((group) => (
            <section key={group.id} aria-labelledby={`menu-${group.id}`}>
              <h2 id={`menu-${group.id}`}>{group.label}</h2>
              {group.items.map(({ title, to, Icon }) => (
                <Link key={to} to={to} aria-current={isCurrent(to, location)} onClick={closeMenu}>
                  <Icon />
                  {title}
                </Link>
              ))}
            </section>
          ))}
          <Link to="/contact?type=addition" className="button button--primary" onClick={closeMenu}>
            <SuggestIcon aria-hidden="true" />
            {t("Suggest a place")}
          </Link>
        </nav>
      </Drawer>
    </header>
  );
};

export default SiteHeader;
