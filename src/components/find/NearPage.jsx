import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CloseIcon from "@mui/icons-material/Close";
import DirectionsIcon from "@mui/icons-material/DirectionsOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import NearMeIcon from "@mui/icons-material/NearMeOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import OpenIcon from "@mui/icons-material/Schedule";
import { CITIES } from "../../data/cities";
import { CITY_OPTIONS } from "../../data/cityOptions";
import { COUNTRIES } from "../../lib/countries";
import { describeDistance, distanceKm, POSITION_MESSAGES, requestPosition, usePosition } from "../../lib/geo";
import { closestCity, FAR_KM, joinKinds, readPoint, sortByDistance, writePoint } from "../../lib/nearby";
import { PAGES } from "../../lib/pageMeta";
import { placePath } from "../../lib/places";
import { describeRules, followsRules, useRules } from "../../lib/preferences";
import { readJson } from "../../lib/storage";
import useNow from "../../lib/useNow";
import usePageTitle from "../../lib/usePageTitle";
import { usePlaces } from "../../lib/usePlaces";
import Dropdown from "../controls/Dropdown";
import { LoadingCards } from "../explore/PlaceCard";
import { CountryScene } from "../home/HeroScene";
import { kindOf, KINDS } from "./kinds";
import PlaceMap from "./PlaceMap";
import PlaceRow, { describeItem, directionsTo, FoodFacts } from "./PlaceRow";
import "../explore/explore.css";
import "./find.css";
import { t } from "../../lib/i18n";

// Of each kind when all three are shown, and of one kind on its own.
const FEW = 3;
const PAGE_SIZE = 12;
// The button to search again shows once the map has moved this far.
const MOVED_KM = 0.4;
const NO_RULES = [];

const useShops = () => {
  const [shops, setShops] = useState(null);
  useEffect(() => {
    let active = true;
    import("../../data/shops.json")
      .then((module) => active && setShops(module.default))
      .catch(() => active && setShops([]));
    return () => {
      active = false;
    };
  }, []);
  return shops;
};

const firstCity = () => {
  const last = readJson("halalworld.country", "");
  return CITIES.find(({ country }) => country === (COUNTRIES[last] ? last : "jp"));
};

// What the map shows about the chosen pin.
const MapCard = ({ entry, onClose }) => {
  const { kind, item, km } = entry;
  const { Icon } = kindOf(kind);
  return (
    <section className="map-card" aria-label={item.name}>
      <span className={`find-icon find-icon--${kind}`}>
        <Icon />
      </span>
      <div>
        <h3>{kind === "shops" ? item.name : <Link to={placePath(item)}>{item.name}</Link>}</h3>
        <p>{describeItem(kind, item)}</p>
        <p>
          <strong>{describeDistance(km, item.isApproximate)}</strong>
          {item.isApproximate && `. ${t("The pin is only roughly right.")}`}
        </p>
        {kind === "restaurants" && <FoodFacts place={item} />}
        <p className="find-row__links">
          {kind !== "shops" && <Link to={placePath(item)}>{t("See details")}</Link>}
          <a className="icon-link" href={directionsTo(kind, item)} target="_blank" rel="noopener noreferrer">
            <DirectionsIcon aria-hidden="true" />
            {t("Directions")}
          </a>
        </p>
      </div>
      <button type="button" className="menu-button" aria-label={t("Close")} onClick={onClose}>
        <CloseIcon />
      </button>
    </section>
  );
};

const NearPage = () => {
  usePageTitle(PAGES["/near"].title);
  const [params, setParams] = useSearchParams();
  const position = usePosition();
  const now = useNow();
  const rules = useRules();
  const shops = useShops();
  const [fallback] = useState(firstCity);
  const [shown, setShown] = useState(PAGE_SIZE);
  const [selectedKey, setSelectedKey] = useState("");
  const [moved, setMoved] = useState(null);
  const mapBox = useRef(null);

  const show = kindOf(params.get("show"))?.key || "";
  const openNow = params.get("open") === "now";
  const rulesOff = params.get("rules") === "off";
  const activeRules = rulesOff ? NO_RULES : rules;
  const at = params.get("at");
  const city = CITIES.find(({ id }) => id === params.get("city"));

  // A point on the map, a city, or where the visitor is, which never goes into
  // the address bar.
  const origin = useMemo(() => {
    const point = readPoint(at);
    if (point) return { ...point, name: "this spot" };
    if (city) return { ...city.coords, name: city.name, cityId: city.id };
    if (position.status === "ready") return { ...position.coords, name: "you", isMe: true };
    return { ...fallback.coords, name: fallback.name, cityId: fallback.id };
  }, [at, city, position, fallback]);
  const country = useMemo(() => closestCity(origin).country, [origin]);

  const restaurants = usePlaces("restaurants", country);
  const mosques = usePlaces("mosques", country);
  const isLoading = restaurants.loading || mosques.loading || !shops;
  const error = restaurants.error || mosques.error;

  const all = useMemo(
    () =>
      isLoading
        ? []
        : joinKinds({
            restaurants: restaurants.places.filter((place) => followsRules(place, activeRules)),
            mosques: mosques.places,
            shops: shops.filter((shop) => shop.country === country),
          }),
    // `activeRules` is a new list each time, with the same words in it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isLoading, restaurants.places, mosques.places, shops, country, activeRules.join()]
  );
  // Without "open now" the time doesn't matter, so the list and the map keep still.
  const minute = openNow ? Math.floor(now.getTime() / 60000) : 0;
  const sorted = useMemo(
    () => sortByDistance(all, origin, { openNow }, openNow ? new Date(minute * 60000) : undefined),
    [all, origin, openNow, minute]
  );
  const isFar = origin.isMe && !isLoading && !openNow && (sorted[0]?.km ?? Infinity) > FAR_KM;
  const items = useMemo(() => (show ? sorted.filter(({ kind }) => kind === show) : sorted), [sorted, show]);
  const selected = sorted.find(({ key }) => key === selectedKey);

  const update = (changes) => {
    setShown(PAGE_SIZE);
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true, state: { keepScroll: true } });
  };
  const moveTo = (changes) => {
    setMoved(null);
    setSelectedKey("");
    update({ at: "", city: "", ...changes });
  };
  const goToMyPlace = () => {
    requestPosition();
    moveTo({});
  };
  const showOnMap = (key) => {
    setSelectedKey(key);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mapBox.current.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest" });
  };
  const handleMove = (center) => setMoved(distanceKm(origin, center) > MOVED_KM ? center : null);

  const renderRow = ({ key, kind, item, km }) => (
    <PlaceRow key={key} kind={kind} item={item} km={km} now={now} isSelected={key === selectedKey} onShow={() => showOnMap(key)} />
  );

  return (
    <>
      <header className="explore-head">
        <div className="wrap">
          <div className="explore-head__top">
            <h1 className="explore-head__title">{t("Near me")}</h1>
            <p>{t("The closest halal food, place to pray and halal shop, on one map.")}</p>
          </div>
          <CountryScene country={country} />
          <div className="explore-search explore-search--near">
            <Dropdown
              label={t("City")}
              hideLabel
              options={CITY_OPTIONS}
              value={origin.cityId || ""}
              placeholder={origin.isMe ? t("Your location") : t("A spot on the map")}
              onChange={(id) => moveTo({ city: id })}
            />
            <button type="button" className="button button--search" onClick={goToMyPlace}>
              <NearMeIcon aria-hidden="true" />
              {position.status === "asking" ? t("Finding you…") : t("Use my location")}
            </button>
          </div>
        </div>
      </header>

      <div className="wrap explore find">
        <div className="filter-row" role="group" aria-label={t("What to show")}>
          {KINDS.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              className="filter-chip"
              aria-pressed={show === key}
              onClick={() => update({ show: show === key ? "" : key })}
            >
              <Icon />
              {t(label)}
            </button>
          ))}
          <button
            type="button"
            className="filter-chip"
            aria-pressed={openNow}
            onClick={() => update({ open: openNow ? "" : "now" })}
          >
            <OpenIcon aria-hidden="true" />
            {t("Open now")}
          </button>
        </div>

        {!at && !city && POSITION_MESSAGES[position.status] && (
          <p className="explore__message" role="alert">
            {`${POSITION_MESSAGES[position.status]} ${t("Or pick a city above.")}`}
          </p>
        )}
        {openNow && (
          <p className="explore__message">
            {show === "mosques"
              ? t("Few places to pray list their hours, so check before you go.")
              : t("Restaurants and shops that don't list their hours are left out.")}
          </p>
        )}
        {rules.length > 0 && show !== "mosques" && show !== "shops" && (
          <p className="explore__message">
            {rulesOff
              ? t("Your halal rules are off for this page.") + " "
              : t("Your halal rules are on for restaurants: {rules}.", { rules: describeRules(rules) }) + " "}
            <button type="button" className="text-button" onClick={() => update({ rules: rulesOff ? "" : "off" })}>
              {rulesOff ? t("Turn them back on") : t("Show everything this time")}
            </button>
          </p>
        )}

        <div className="near">
          <div ref={mapBox} className="near__map">
            <PlaceMap
              items={items}
              origin={origin}
              selected={selected}
              onSelect={setSelectedKey}
              onMove={handleMove}
            >
              {moved && !selected && (
                <button type="button" className="button button--primary near__here" onClick={() => moveTo({ at: writePoint(moved) })}>
                  <RefreshIcon aria-hidden="true" />
                  {t("List places here")}
                </button>
              )}
              {selected && <MapCard entry={selected} onClose={() => setSelectedKey("")} />}
            </PlaceMap>
          </div>

          <div className="near__list">
            {error ? (
              <div className="notice">
                <h2>{t("The list didn't load")}</h2>
                <p>{t("Check your internet connection, then try again.")}</p>
                <button
                  type="button"
                  className="button button--primary"
                  onClick={() => {
                    restaurants.refetch();
                    mosques.refetch();
                  }}
                >
                  <RefreshIcon aria-hidden="true" />
                  {t("Try again")}
                </button>
              </div>
            ) : isLoading ? (
              <LoadingCards count={4} label={t("Looking for places nearby")} kind="shop" />
            ) : isFar ? (
              <div className="notice">
                <h2>{t("Nothing listed close to you")}</h2>
                <p>{t("Halal World covers Japan, South Korea and Canada. Pick a city above to see what's there.")}</p>
              </div>
            ) : show ? (
              <section aria-labelledby="near-title">
                <h2 id="near-title">{t(`${kindOf(show).label} closest to {name}`, { name: origin.name })}</h2>
                {items.length === 0 && (
                  <p className="near__none">
                    {openNow ? t("None that we know to be open now.") : t("None listed around here.")}
                  </p>
                )}
                <ul className="find-list">{items.slice(0, shown).map(renderRow)}</ul>
                {items.length > shown && (
                  <button type="button" className="button" onClick={() => setShown((current) => current + PAGE_SIZE)}>
                    <ExpandMoreIcon aria-hidden="true" />
                    {t("Show {min} more", { min: Math.min(PAGE_SIZE, items.length - shown) })}
                  </button>
                )}
              </section>
            ) : (
              KINDS.map(({ key, title, label }) => {
                const closest = sorted.filter(({ kind }) => kind === key).slice(0, FEW);
                return (
                  <section key={key} aria-labelledby={`near-${key}`}>
                    <div className="near__head">
                      <h2 id={`near-${key}`}>{t(title)}</h2>
                      {closest.length > 0 && (
                        <button type="button" className="text-button" onClick={() => update({ show: key })}>
                          {t(`More ${label.toLowerCase()}`)}
                        </button>
                      )}
                    </div>
                    {closest.length > 0 ? (
                      <ul className="find-list">{closest.map(renderRow)}</ul>
                    ) : (
                      <p className="near__none">
                        {openNow ? t("None that we know to be open now.") : t("None listed in {name}.", { name: COUNTRIES[country].name })}
                      </p>
                    )}
                  </section>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default NearPage;
