import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Drawer, useMediaQuery } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import NearMeIcon from "@mui/icons-material/NearMeOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { COUNTRIES, COUNTRY_LIST } from "../../lib/countries";
import { distanceKm, POSITION_MESSAGES, requestPosition, usePosition } from "../../lib/geo";
import { countAreas, FILTERS, filterPlaces } from "../../lib/places";
import { describeRules, useRules } from "../../lib/preferences";
import { addRecent } from "../../lib/recentPlaces";
import { writeJson } from "../../lib/storage";
import { describeSearch, suggestChanges } from "../../lib/suggestions";
import usePageTitle from "../../lib/usePageTitle";
import { usePlaces } from "../../lib/usePlaces";
import NotFound from "../layout/NotFound";
import LoadingRows from "./LoadingRows";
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

// Up and down arrows move between places in the list.
const moveFocus = (event) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step || !event.target.matches("h3 a")) return;
  const links = [...event.currentTarget.querySelectorAll("h3 a")];
  const next = links[links.indexOf(event.target) + step];
  if (next) {
    event.preventDefault();
    next.focus();
  }
};

const Explore = ({ type, country }) => {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isWide = useMediaQuery("(min-width: 1080px)", { noSsr: true });
  const [shown, setShown] = useState(PAGE_SIZE);

  const query = params.get("q") || "";
  const area = params.get("area") || "";
  const only = params.get("only") || "";
  const position = usePosition();
  const sorts = SORTS[type];
  const defaultSort = sorts[0][0];
  const sort =
    [...sorts, ["near"]].some(([key]) => key === params.get("sort")) ? params.get("sort") : defaultSort;
  const isNear = sort === "near" && position.status === "ready";
  const placeId = params.get("place");
  // The visitor's own rules are added to whatever is picked on this page,
  // unless they chose to see everything this time.
  const myRules = useRules();
  const rulesOff = params.get("rules") === "off";
  const rules = useMemo(
    () => (type === "restaurants" && !rulesOff ? myRules : []),
    [type, rulesOff, myRules]
  );
  const filters = useMemo(
    () =>
      type === "restaurants"
        ? FILTERS.map(({ key }) => key).filter((key) => only.split(",").includes(key) || rules.includes(key))
        : [],
    [only, type, rules]
  );

  const title = getTitle(type, country);
  usePageTitle(title);

  useEffect(() => writeJson("halalworld.country", country.code), [country.code]);

  const { places, loading, error, refetch } = usePlaces(type, country.code);
  const areas = useMemo(() => countAreas(places), [places]);
  const distances = useMemo(() => {
    if (!isNear) return null;
    return new Map(
      places.filter((place) => place.coords).map((place) => [place.id, distanceKm(position.coords, place.coords)])
    );
  }, [isNear, places, position.coords]);
  const results = useMemo(() => {
    const found = filterPlaces(places, { query, area, filters, sort: sort === "near" ? defaultSort : sort });
    // Places without a known location go last.
    return distances
      ? found.sort((a, b) => (distances.get(a.id) ?? Infinity) - (distances.get(b.id) ?? Infinity))
      : found;
  }, [places, query, area, filters, sort, defaultSort, distances]);
  const hiddenByRules = useMemo(
    () =>
      rules.length > 0
        ? filterPlaces(places, { query, area, filters: only.split(",").filter(Boolean) }).length - results.length
        : 0,
    [rules, places, query, area, only, results.length]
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

  // "/" jumps to the search box, as on many sites.
  const searchBox = useRef(null);
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "/" && !event.target.closest("input, textarea, select, dialog")) {
        event.preventDefault();
        searchBox.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const openPlace = places.find((place) => place.id === placeId);
  useEffect(() => {
    if (openPlace) addRecent(openPlace);
    // Only when a different place is opened, not when its details arrive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openPlace?.id]);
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

  const hasFilters = Boolean(query || area || only);
  const clearFilters = () => {
    sentQuery.current = "";
    setText("");
    update({ q: "", area: "", only: "" });
  };
  const toggleFilter = (key) =>
    update({
      only: (filters.includes(key) ? filters.filter((f) => f !== key) : [...filters, key])
        .filter((f) => !rules.includes(f))
        .join(","),
    });
  const showNearest = () => {
    requestPosition();
    update({ sort: "near" });
  };

  const noun = type === "restaurants" ? ["restaurant", "restaurants"] : ["place", "places"];
  const suggestions = useMemo(
    () => (results.length === 0 && !loading ? suggestChanges(places, { query, area, filters }) : []),
    [results.length, loading, places, query, area, filters]
  );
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
            ref={searchBox}
            className="field"
            type="search"
            aria-label="Search by name, city or station"
            aria-keyshortcuts="/"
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
          onChange={(event) =>
            event.target.value === "near"
              ? showNearest()
              : update({ sort: event.target.value === defaultSort ? "" : event.target.value })
          }
        >
          <option value="near">Nearest to me</option>
          {sorts.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-row" role="group" aria-label="Narrow the list">
        <button type="button" className="filter-chip filter-chip--near" aria-pressed={isNear} onClick={() => (isNear ? update({ sort: "" }) : showNearest())}>
          <NearMeIcon aria-hidden="true" />
          {position.status === "asking" ? "Finding you…" : "Near me"}
        </button>
        {type === "restaurants" &&
          FILTERS.map((filter) => {
            const isRule = rules.includes(filter.key);
            return (
              <button
                key={filter.key}
                type="button"
                className="filter-chip"
                aria-pressed={filters.includes(filter.key)}
                disabled={isRule}
                title={isRule ? "On because it's one of your halal rules" : undefined}
                onClick={() => toggleFilter(filter.key)}
              >
                {filter.label}
              </button>
            );
          })}
      </div>

      {sort === "near" && POSITION_MESSAGES[position.status] && (
        <p className="explore__message" role="alert">{POSITION_MESSAGES[position.status]}</p>
      )}
      {type === "restaurants" && myRules.length > 0 && !loading && (
        <p className="explore__message">
          {rulesOff
            ? "Your halal rules are off for this list. "
            : `Your halal rules are on: ${describeRules(myRules)}. ${hiddenByRules.toLocaleString("en")} hidden. `}
          <button type="button" className="text-button" onClick={() => update({ rules: rulesOff ? "" : "off" })}>
            {rulesOff ? "Turn them back on" : "Show everything this time"}
          </button>
        </p>
      )}

      {loading ? (
        <LoadingRows />
      ) : error ? (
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
                <h2>{describeSearch({ query, area, filters }, noun[1])}</h2>
                {suggestions.length > 0 ? (
                  <>
                    <p>These come close:</p>
                    <div className="notice__options">
                      {suggestions.map(({ key, label, changes, removes }) => (
                        <button
                          key={key}
                          type="button"
                          className="button"
                          onClick={() => {
                            if ("q" in changes) setText("");
                            update(rules.includes(removes) ? { ...changes, rules: "off" } : changes);
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p>Many places haven't stated every detail, so they drop out when you filter on it.</p>
                )}
                <button type="button" className="text-button" onClick={clearFilters}>
                  Clear search and filters
                </button>
              </div>
            ) : (
              // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
              <ul className="place-list" onKeyDown={moveFocus}>
                {results.slice(0, shown).map((place) => (
                  <PlaceRow
                    key={place.id}
                    place={place}
                    to={placeLink(place)}
                    linkProps={{ replace: isWide, state: { fromList: !isWide } }}
                    selected={isWide && place.id === selected?.id}
                    km={distances?.get(place.id)}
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
