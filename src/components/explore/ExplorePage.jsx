import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { Drawer, useMediaQuery } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import { COUNTRIES, COUNTRY_LIST } from "../../lib/countries";
import { countAreas, FILTERS, filterPlaces, toPlace } from "../../lib/places";
import { writeJson } from "../../lib/storage";
import usePageTitle from "../../lib/usePageTitle";
import NotFound from "../layout/NotFound";
import { GET_MOSQUES, GET_RESTAURANTS } from "./placeQueries";
import PlaceDetail from "./PlaceDetail";
import PlaceRow from "./PlaceRow";
import "./explore.css";

const PAGE_SIZE = 30;

// The first option for each type is the default.
const NAME_AND_AREA = [
  ["name", "Name, A to Z"],
  ["area", "Area"],
];
const SORTS = {
  restaurants: [["halal", "Certified first"], ...NAME_AND_AREA],
  mosques: NAME_AND_AREA,
};

const getTitle = (type, country) => {
  if (type === "restaurants") return `Halal restaurants in ${country.name}`;
  return country.code === "sk"
    ? `Mosques and prayer rooms in ${country.name}`
    : `Mosques in ${country.name}`;
};

const LoadingRows = () => (
  <div role="status">
    <span className="visually-hidden">Loading places</span>
    {Array.from({ length: 6 }, (_, index) => (
      <div key={index} className="loading-row" aria-hidden="true">
        <span style={{ width: "38%" }} />
        <span style={{ width: "62%" }} />
        <span style={{ width: "50%" }} />
      </div>
    ))}
  </div>
);

const Explore = ({ type, country }) => {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isWide = useMediaQuery("(min-width: 1080px)", { noSsr: true });
  const [shown, setShown] = useState(PAGE_SIZE);

  const query = params.get("q") || "";
  const area = params.get("area") || "";
  const only = params.get("only") || "";
  const sorts = SORTS[type];
  const defaultSort = sorts[0][0];
  const sort = sorts.some(([key]) => key === params.get("sort")) ? params.get("sort") : defaultSort;
  const placeId = params.get("place");
  const filters = useMemo(
    () => (type === "restaurants" ? only.split(",").filter((key) => FILTERS.some((f) => f.key === key)) : []),
    [only, type]
  );

  const title = getTitle(type, country);
  usePageTitle(title);

  useEffect(() => writeJson("halalworld.country", country.code), [country.code]);

  const { loading, error, data, refetch } = useQuery(
    type === "restaurants" ? GET_RESTAURANTS : GET_MOSQUES,
    // Show the places that did load even if a few records are invalid.
    { variables: { country: country.code }, errorPolicy: "all", notifyOnNetworkStatusChange: true }
  );

  const places = useMemo(
    () => (data?.places || []).filter(Boolean).map((raw) => toPlace(raw, type, country.code)),
    [data, type, country.code]
  );
  const areas = useMemo(() => countAreas(places), [places]);
  const results = useMemo(
    () => filterPlaces(places, { query, area, filters, sort }),
    [places, query, area, filters, sort]
  );

  // Changing any filter starts the list again and drops the open place.
  const update = (changes) => {
    setShown(PAGE_SIZE);
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete("place");
        Object.entries(changes).forEach(([key, value]) =>
          value ? next.set(key, value) : next.delete(key)
        );
        return next;
      },
      { replace: true }
    );
  };

  // Typing updates the list after a short pause, so the address bar and the
  // map don't change on every key.
  const [text, setText] = useState(query);
  const sentQuery = useRef(query);
  useEffect(() => {
    if (query !== sentQuery.current) {
      sentQuery.current = query;
      setText(query);
    }
  }, [query]);
  useEffect(() => {
    if (text === sentQuery.current) return undefined;
    const timer = setTimeout(() => {
      sentQuery.current = text;
      update({ q: text });
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const openPlace = places.find((place) => place.id === placeId);
  const selected = openPlace || (isWide ? results[0] : undefined);

  const placeLink = (place) => {
    const next = new URLSearchParams(params);
    next.set("place", place.id);
    return { search: `?${next}` };
  };

  const closePlace = () => {
    // Opened from the list: go back, so the Back button doesn't reopen it.
    if (location.state?.fromList) {
      navigate(-1);
      return;
    }
    const next = new URLSearchParams(params);
    next.delete("place");
    setParams(next, { replace: true });
  };

  const hasFilters = Boolean(query || area || filters.length);
  const clearFilters = () => {
    sentQuery.current = "";
    setText("");
    update({ q: "", area: "", only: "" });
  };
  const toggleFilter = (key) =>
    update({
      only: (filters.includes(key) ? filters.filter((f) => f !== key) : [...filters, key]).join(","),
    });

  const noun = type === "restaurants" ? ["restaurant", "restaurants"] : ["place", "places"];
  const countText = `${results.length.toLocaleString("en")} ${results.length === 1 ? noun[0] : noun[1]}`;

  return (
    <div className="wrap explore">
      <div className="explore__head">
        <h1>{title}</h1>
        <nav className="country-tabs" aria-label="Country">
          {COUNTRY_LIST.map((item) => (
            <Link
              key={item.code}
              to={`/${type}/${item.code}${only ? `?only=${only}` : ""}`}
              aria-current={item.code === country.code ? "page" : undefined}
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </div>

      <div className="explore__controls">
        <div className="search-field">
          <SearchIcon aria-hidden="true" />
          <input
            className="field"
            type="search"
            aria-label="Search by name, city or station"
            placeholder={type === "restaurants" ? "Name, dish, city or station" : "Name, city or address"}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </div>
        <select
          className="field"
          aria-label={country.areaLabel}
          value={area}
          onChange={(event) => update({ area: event.target.value })}
        >
          <option value="">{`${country.areaLabel}: all`}</option>
          {areas.map(([name, count]) => (
            <option key={name} value={name}>{`${name} (${count})`}</option>
          ))}
          {area && !areas.some(([name]) => name === area) && <option value={area}>{area}</option>}
        </select>
        <select
          className="field"
          aria-label="Sort by"
          value={sort}
          onChange={(event) => update({ sort: event.target.value === defaultSort ? "" : event.target.value })}
        >
          {sorts.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {type === "restaurants" && (
        <div className="filter-row" role="group" aria-label="Only show places with">
          {FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className="filter-chip"
              aria-pressed={filters.includes(filter.key)}
              onClick={() => toggleFilter(filter.key)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <LoadingRows />
      ) : error && places.length === 0 ? (
        <div className="notice">
          <h2>The list didn't load</h2>
          <p>Check your internet connection, then try again.</p>
          <button type="button" className="button button--primary" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      ) : (
        <div className="explore__body">
          <section aria-label="Results">
            <div className="explore__count">
              <p role="status">{countText}</p>
              {hasFilters && (
                <button type="button" className="text-button" onClick={clearFilters}>
                  Clear search and filters
                </button>
              )}
            </div>

            {results.length === 0 ? (
              <div className="notice">
                <h2>Nothing matches yet</h2>
                <p>
                  Try a nearby city or remove a filter. Many places haven't stated every detail, so
                  they drop out when you filter on it.
                </p>
                <button type="button" className="button button--primary" onClick={clearFilters}>
                  Clear search and filters
                </button>
              </div>
            ) : (
              <ul className="place-list">
                {results.slice(0, shown).map((place) => (
                  <PlaceRow
                    key={place.id}
                    place={place}
                    to={placeLink(place)}
                    linkProps={{ replace: isWide, state: { fromList: !isWide } }}
                    selected={isWide && place.id === selected?.id}
                  />
                ))}
              </ul>
            )}
            {results.length > shown && (
              <button
                type="button"
                className="button explore__more"
                onClick={() => setShown((count) => count + PAGE_SIZE)}
              >
                {`Show ${Math.min(PAGE_SIZE, results.length - shown)} more`}
              </button>
            )}
          </section>

          {isWide && selected && (
            <aside className="explore__detail" aria-label="Selected place">
              <PlaceDetail key={selected.id} place={selected} />
            </aside>
          )}
        </div>
      )}

      {!isWide && (
        <Drawer
          anchor="bottom"
          open={Boolean(openPlace)}
          onClose={closePlace}
          PaperProps={{ className: "detail-sheet", "aria-label": openPlace?.name }}
        >
          <button type="button" className="detail-sheet__close" aria-label="Close" onClick={closePlace}>
            <CloseIcon />
          </button>
          {openPlace && <PlaceDetail key={openPlace.id} place={openPlace} />}
        </Drawer>
      )}
    </div>
  );
};

const ExplorePage = ({ type }) => {
  const { countryId } = useParams();
  const country = COUNTRIES[countryId];
  // The key resets the search box and page size when the list changes.
  return country ? <Explore key={`${type}-${countryId}`} type={type} country={country} /> : <NotFound />;
};

export default ExplorePage;
