import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import NearMeIcon from "@mui/icons-material/NearMeOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { COUNTRIES, COUNTRY_LIST } from "../../lib/countries";
import { describeDistance, distanceKm, POSITION_MESSAGES, requestPosition, usePosition } from "../../lib/geo";
import { describeOpening } from "../../lib/hours";
import usePageTitle from "../../lib/usePageTitle";
import LoadingRows from "../explore/LoadingRows";
import NotFound from "../layout/NotFound";
import "../explore/explore.css";
import "../trip/trip.css";

const PAGE_SIZE = 30;

const mapsUrl = (shop) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.name} ${shop.lat},${shop.lng}`)}`;

const Shops = ({ country }) => {
  usePageTitle(`Halal shops in ${country.name}`);
  const [shops, setShops] = useState(null);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState("");
  const [isNear, setIsNear] = useState(false);
  const [shown, setShown] = useState(PAGE_SIZE);
  const position = usePosition();
  const nearReady = isNear && position.status === "ready";

  useEffect(() => {
    let active = true;
    import("../../data/shops.json")
      .then((module) => active && setShops(module.default))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  const results = useMemo(() => {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    return (shops || [])
      .filter((shop) => shop.country === country.code)
      .filter((shop) => {
        const all = [shop.name, shop.localName, shop.address, shop.area, shop.kind].join(" ").toLowerCase();
        return words.every((word) => all.includes(word));
      })
      .map((shop) => ({ shop, km: nearReady ? distanceKm(position.coords, shop) : undefined }))
      .sort((a, b) =>
        nearReady ? a.km - b.km : (a.shop.area || "~").localeCompare(b.shop.area || "~") || a.shop.name.localeCompare(b.shop.name)
      );
  }, [shops, text, country.code, nearReady, position.coords]);

  return (
    <div className="wrap explore">
      <div className="explore__head">
        <h1>Halal shops in {country.name}</h1>
        <nav className="country-tabs" aria-label="Country">
          {COUNTRY_LIST.map(({ code, name }) => (
            <Link key={code} to={`/shops/${code}`} aria-current={code === country.code ? "page" : undefined}>
              {name}
            </Link>
          ))}
        </nav>
      </div>
      <div className="shops__controls">
        <div className="search-field">
          <SearchIcon aria-hidden="true" />
          <input
            className="field"
            type="search"
            aria-label="Search shops by name or city"
            placeholder="Shop name or city"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setShown(PAGE_SIZE);
            }}
          />
        </div>
        <button
          type="button"
          className="filter-chip filter-chip--near"
          aria-pressed={nearReady}
          onClick={() => {
            if (!nearReady) requestPosition();
            setIsNear(!nearReady);
          }}
        >
          <NearMeIcon aria-hidden="true" />
          {position.status === "asking" ? "Finding you…" : "Near me"}
        </button>
      </div>
      {isNear && POSITION_MESSAGES[position.status] && (
        <p className="explore__message" role="alert">{POSITION_MESSAGES[position.status]}</p>
      )}

      {failed ? (
        <div className="notice">
          <h2>The list didn't load</h2>
          <p>Check your internet connection, then reload the page.</p>
        </div>
      ) : !shops ? (
        <LoadingRows />
      ) : (
        <>
          <div className="explore__count shops__count">
            <p role="status">{results.length === 1 ? "1 shop" : `${results.length} shops`}</p>
          </div>
          {results.length === 0 ? (
            <div className="notice">
              <h2>{text ? `No shops for “${text}”` : "No shops listed yet"}</h2>
              <p>
                Know one? <Link to="/contact?type=addition">Suggest it</Link> and we'll add it.
              </p>
            </div>
          ) : (
            <ul className="place-list shops">
              {results.slice(0, shown).map(({ shop, km }) => {
                const opening = describeOpening(shop);
                return (
                  <li key={shop.id} className="place-row">
                    <div className="place-row__text">
                      <h3>
                        {shop.name}
                        {shop.localName && <span className="place-row__local">{shop.localName}</span>}
                      </h3>
                      <p className="place-row__where">
                        {km !== undefined && <strong>{describeDistance(km)}</strong>}
                        <span>{[shop.kind, shop.address || shop.area].filter(Boolean).join(" in ")}</span>
                      </p>
                      {opening && <p className={opening.open ? "opening opening--open" : "opening"}>{opening.text}</p>}
                    </div>
                    <div className="shops__links">
                      {shop.phone && <a href={`tel:${shop.phone.replace(/[^\d+]/g, "")}`} aria-label={`Call ${shop.name}`}>Call</a>}
                      {shop.website && <a href={shop.website} target="_blank" rel="noopener noreferrer" aria-label={`${shop.name} website`}>Website</a>}
                      <a href={mapsUrl(shop)} target="_blank" rel="noopener noreferrer" aria-label={`Directions to ${shop.name}`}>Directions</a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {results.length > shown && (
            <button type="button" className="button explore__more" onClick={() => setShown((count) => count + PAGE_SIZE)}>
              {`Show ${Math.min(PAGE_SIZE, results.length - shown)} more`}
            </button>
          )}
          <p className="trip-note">
            Shops come from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>,
            where volunteers mark them as selling halal food. Not everything on the shelf will be halal, so read each label or{" "}
            <Link to="/numbers">check the ingredients</Link>.
          </p>
        </>
      )}
    </div>
  );
};

const ShopsPage = () => {
  const country = COUNTRIES[useParams().countryId];
  return country ? <Shops key={country.code} country={country} /> : <NotFound />;
};

export default ShopsPage;
