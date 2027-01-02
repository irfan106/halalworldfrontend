import React, { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Drawer, useMediaQuery } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import MapIcon from "@mui/icons-material/MapOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import OpenIcon from "@mui/icons-material/Schedule";
import { findArea, findTown, isInArea, listPath } from "../../lib/areas";
import { COUNTRIES } from "../../lib/countries";
import { distanceKm, POSITION_MESSAGES, requestPosition, usePosition } from "../../lib/geo";
import { countFoods, FOODS, showFoodFirst } from "../../lib/food";
import { mapPath } from "../../lib/nearby";
import { countPrayerKinds, PRAYER_KINDS } from "../../lib/prayerPlaces";
import { listHeading, listTitle } from "../../lib/pageMeta";
import { checkQuery, countAreas, countTowns, FILTERS, filterPlaces, placePath } from "../../lib/places";
import { describeRules, useRules } from "../../lib/preferences";
import { addRecent } from "../../lib/recentPlaces";
import { writeJson } from "../../lib/storage";
import { describeSearch, suggestChanges } from "../../lib/suggestions";
import useNow from "../../lib/useNow";
import usePageTitle from "../../lib/usePageTitle";
import { usualFoods, usualPrayerPlaces } from "../../lib/usualKinds";
import { usePlaces } from "../../lib/usePlaces";
import { FactIcon } from "../icons";
import SpellingNote from "../find/SpellingNote";
import NotFound from "../layout/NotFound";
import Dropdown from "../controls/Dropdown";
import AreaLinks from "./AreaLinks";
import DishArt, { dishBackdrop } from "./DishArt";
import ExploreHead from "./ExploreHead";
import PicturePicker from "./PicturePicker";
import PlaceCard, { LoadingCards } from "./PlaceCard";
import PlaceDetail from "./PlaceDetail";
import PrayerArt, { prayerBackdrop } from "./PrayerArt";
import PrayerTimes from "./PrayerTimes";
import "./explore.css";
import { LANGUAGE, t } from "../../lib/i18n";

// "24 mosques". In other languages a kind of place stands before its number.
const countOf = (count, [one, many], kind) => {
  const number = count.toLocaleString("en");
  if (LANGUAGE.code === "en") return `${number} ${count === 1 ? one : many}`;
  return kind ? `${kind.label}: ${number}` : t(`{count} ${many}`, { count: number });
};

const PAGE_SIZE = 24;
// Too few foods, or too few places in each, isn't worth a row of its own.
const MIN_FOODS = 3;
const MIN_PLACES = 3;

// The first option for each type is the default.
const NAME_AND_AREA = [
  ["name", t("Name, A to Z")],
  ["area", t("Area")],
];
const SORTS = {
  restaurants: [["halal", t("Certified first")], ...NAME_AND_AREA],
  mosques: [["mosque", t("Mosques first")], ...NAME_AND_AREA],
};

// Arrow keys move between the cards, up and down by a whole row.
const moveFocus = (event) => {
  if (!event.target.matches("h3 a")) return;
  const columns = getComputedStyle(event.currentTarget).gridTemplateColumns.split(" ").length;
  const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }[event.key];
  if (!step) return;
  const links = [...event.currentTarget.querySelectorAll("h3 a")];
  const next = links[links.indexOf(event.target) + step];
  if (next) {
    event.preventDefault();
    next.focus();
  }
};

const Explore = ({ type, country, pathArea }) => {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isWide = useMediaQuery("(min-width: 1080px)", { noSsr: true });
  const [shown, setShown] = useState(PAGE_SIZE);

  const query = params.get("q") || "";
  const area = pathArea || params.get("area") || "";
  const only = params.get("only") || "";
  const food = params.get("food") || "";
  const openNow = type === "restaurants" && params.get("open") === "now";
  const kind =
    type === "mosques" && PRAYER_KINDS.some(({ key }) => key === params.get("kind")) ? params.get("kind") : "";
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

  const title = listTitle(type, country.code, area);
  usePageTitle(title);

  useEffect(() => writeJson("halalworld.country", country.code), [country.code]);

  const { places, loading, error, refetch } = usePlaces(type, country.code);
  const areas = useMemo(() => countAreas(places), [places]);
  const { search, corrected, suggestion } = useMemo(() => checkQuery(places, query), [places, query]);
  const withHours = useMemo(() => places.filter(({ hours }) => hours).length, [places]);
  // Without "open now" the time doesn't matter, so the list keeps still.
  const clock = useNow();
  const minute = openNow ? Math.floor(clock.getTime() / 60000) : 0;
  const now = useMemo(() => new Date(minute * 60000), [minute]);
  // On the page of an area or town, only the towns in the same area.
  const towns = useMemo(() => {
    const around = findTown(country.code, area)?.area || area;
    return countTowns(around ? places.filter((place) => place.area === around) : places);
  }, [places, country.code, area]);
  // Until the counts are known the usual kinds are shown, so the page doesn't jump.
  const foods = useMemo(() => {
    if (loading && type === "restaurants") return usualFoods(FOODS, country.code);
    const listed = countFoods(places).filter(({ count }) => count >= MIN_PLACES);
    return listed.length >= MIN_FOODS ? listed : [];
  }, [places, loading, type, country.code]);
  // Counted within the chosen area. A chosen kind stays, so it can be undone.
  const kinds = useMemo(() => {
    if (type !== "mosques") return [];
    if (loading) return usualPrayerPlaces(PRAYER_KINDS, country.code, area);
    const here = countPrayerKinds(area ? places.filter((place) => isInArea(place, area)) : places);
    const isMissing = kind && !here.some(({ key }) => key === kind);
    return isMissing ? [...here, { ...PRAYER_KINDS.find(({ key }) => key === kind), count: 0 }] : here;
  }, [type, places, loading, area, kind, country.code]);
  const distances = useMemo(() => {
    if (!isNear) return null;
    return new Map(
      places.filter((place) => place.coords).map((place) => [place.id, distanceKm(position.coords, place.coords)])
    );
  }, [isNear, places, position.coords]);
  const results = useMemo(() => {
    const found = filterPlaces(places, { query: search, area, food, kind, filters, openNow, sort: sort === "near" ? defaultSort : sort }, now);
    // Places without a known location go last.
    return distances
      ? found.sort((a, b) => (distances.get(a.id) ?? Infinity) - (distances.get(b.id) ?? Infinity))
      : found;
  }, [places, search, area, food, kind, filters, openNow, now, sort, defaultSort, distances]);
  const hiddenByRules = useMemo(
    () =>
      rules.length > 0
        ? filterPlaces(places, { query: search, area, food, kind, openNow, filters: only.split(",").filter(Boolean) }, now).length - results.length
        : 0,
    [rules, places, search, area, food, kind, openNow, now, only, results.length]
  );

  // Changing any filter starts the list again and drops the open place.
  const update = ({ area: nextArea = area, ...changes }) => {
    setShown(PAGE_SIZE);
    const next = new URLSearchParams(params);
    next.delete("place");
    next.delete("area");
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    navigate(listPath(type, country.code, nextArea, next), { replace: true, state: { keepScroll: true } });
  };

  const openPlace = places.find((place) => place.id === placeId);
  useEffect(() => {
    if (openPlace) addRecent(openPlace);
    // Only when a different place is opened, not when its details arrive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openPlace?.id]);

  // The link is the place's own page, so it can be shared, opened in a new tab
  // and found by search engines. A plain click opens it beside the list.
  const openBesideList = (event, place) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const next = new URLSearchParams(params);
    next.set("place", place.id);
    navigate({ search: `?${next}` }, { state: { fromList: true } });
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

  const hasFilters = Boolean(query || area || food || kind || only || openNow);
  const clearFilters = () => update({ q: "", area: "", food: "", kind: "", only: "", open: "" });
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

  const chosenKind = PRAYER_KINDS.find(({ key }) => key === kind);
  const noun =
    type === "restaurants"
      ? ["restaurant", "restaurants"]
      : chosenKind
      ? [chosenKind.one, chosenKind.many]
      : ["place to pray", "places to pray"];
  const suggestions = useMemo(
    () => (results.length === 0 && !loading ? suggestChanges(places, { query: search, area, food, kind, filters, openNow }, now) : []),
    [results.length, loading, places, search, area, food, kind, filters, openNow, now]
  );
  const countText = loading
    ? t("Loading places")
    : countOf(results.length, noun, chosenKind);

  return (
    <>
      <ExploreHead
        title={listHeading(type, country.code, area)}
        country={country}
        countryLink={(code) => `/${type}/${code}${only ? `?only=${only}` : ""}`}
        searchLabel={t("Search by name, city or station")}
        placeholder={type === "restaurants" ? t("Name, dish, city or station") : t("Name, city or address")}
        query={query}
        onQuery={(value) => update({ q: value })}
        areas={areas}
        area={area}
        onArea={(value) => update({ area: value })}
        isNear={isNear}
        onNear={() => (isNear ? update({ sort: "" }) : showNearest())}
      />

      <div className="wrap explore">
        {type === "mosques" && <PrayerTimes country={country.code} area={area} places={places} loading={loading} />}
        {kinds.length > 1 && (
          <PicturePicker
            title={t("Where would you like to pray?")}
            options={kinds.map((item) => ({
              ...item,
              backdrop: prayerBackdrop(item.key),
              art: <PrayerArt kind={item.key} />,
            }))}
            value={kind}
            onChange={(value) => update({ kind: value })}
          />
        )}
        {foods.length > 0 && (
          <PicturePicker
            title={t("What would you like to eat?")}
            options={foods.map((item) => ({
              ...item,
              backdrop: dishBackdrop(item.key),
              art: <DishArt food={item.key} />,
            }))}
            value={food}
            onChange={(value) => update({ food: value })}
          />
        )}

        <section aria-label={t("Results")}>
          {type === "restaurants" && (
            <div className="filter-row" role="group" aria-label={t("Narrow the list")}>
              {FILTERS.map((filter) => {
                const isRule = rules.includes(filter.key);
                return (
                  <button
                    key={filter.key}
                    type="button"
                    className="filter-chip"
                    aria-pressed={filters.includes(filter.key)}
                    disabled={isRule}
                    title={isRule ? t("On because it's one of your halal rules") : undefined}
                    onClick={() => toggleFilter(filter.key)}
                  >
                    <FactIcon fact={filter.key} value={filter.value} />
                    {filter.label}
                  </button>
                );
              })}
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
          )}

          <SpellingNote query={query} corrected={corrected} suggestion={suggestion} onPick={(value) => update({ q: value })} />
          {openNow && !loading && (
            <p className="explore__message">
              {t("We know the hours of {withHours} of {count} restaurants in {name}. The others are left out.", { withHours: withHours.toLocaleString("en"), count: places.length.toLocaleString("en"), name: country.name })}
            </p>
          )}
          {sort === "near" && POSITION_MESSAGES[position.status] && (
            <p className="explore__message" role="alert">{POSITION_MESSAGES[position.status]}</p>
          )}
          {type === "restaurants" && myRules.length > 0 && !loading && (
            <p className="explore__message">
              {rulesOff
                ? t("Your halal rules are off for this list.") + " "
                : t("Your halal rules are on: {rules}. {hiddenByRules} hidden.", { rules: describeRules(myRules), hiddenByRules: hiddenByRules.toLocaleString("en") }) + " "}
              <button type="button" className="text-button" onClick={() => update({ rules: rulesOff ? "" : "off" })}>
                {rulesOff ? t("Turn them back on") : t("Show everything this time")}
              </button>
            </p>
          )}

          {error && !loading ? (
            <div className="notice">
              <h2>{t("The list didn't load")}</h2>
              <p>{t("Check your internet connection, then try again.")}</p>
              <button type="button" className="button button--primary" onClick={() => refetch()}>
                <RefreshIcon aria-hidden="true" />
                {t("Try again")}
              </button>
            </div>
          ) : (
            <>
              <div className="explore__count">
                <p role="status">{countText}</p>
                {hasFilters && (
                  <button type="button" className="text-button" onClick={clearFilters}>
                    <CloseIcon aria-hidden="true" />
                    {t("Clear search and filters")}
                  </button>
                )}
                {!loading && results.length > 0 && (
                  <Link className="button" to={mapPath(type, country.code, area || search ? results : [], openNow)}>
                    <MapIcon aria-hidden="true" />
                    {t("Map")}
                  </Link>
                )}
                <Dropdown
                  label={t("Sort by")}
                  hideLabel
                  options={[
                    ...sorts.map(([value, label]) => ({ value, label })),
                    { value: "near", label: t("Nearest to me") },
                  ]}
                  value={sort}
                  onChange={(value) =>
                    value === "near" ? showNearest() : update({ sort: value === defaultSort ? "" : value })
                  }
                />
              </div>
              {loading ? (
                <LoadingCards count={6} withArt={type === "restaurants"} kind={type === "restaurants" ? "restaurant" : "mosque"} />
              ) : results.length === 0 ? (
                <div className="notice">
                  <h2>{describeSearch({ query, area, food, kind, filters, openNow }, noun[1])}</h2>
                  {suggestions.length > 0 ? (
                    <>
                      <p>{t("These come close:")}</p>
                      <div className="notice__options">
                        {suggestions.map(({ key, label, changes, removes }) => (
                          <button
                            key={key}
                            type="button"
                            className="button"
                            onClick={() => update(rules.includes(removes) ? { ...changes, rules: "off" } : changes)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p>{t("Many places haven't stated every detail, so they drop out when you filter on it.")}</p>
                  )}
                  <button type="button" className="text-button" onClick={clearFilters}>
                    <CloseIcon aria-hidden="true" />
                    {t("Clear search and filters")}
                  </button>
                </div>
              ) : (
                // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
                <ul className="place-cards" onKeyDown={moveFocus}>
                  {results.slice(0, shown).map((place) => (
                    <PlaceCard
                      key={place.id}
                      place={food ? showFoodFirst(place, food) : place}
                      to={placePath(place)}
                      linkProps={{ onClick: (event) => openBesideList(event, place) }}
                      km={distances?.get(place.id)}
                      withArt={type === "restaurants"}
                    />
                  ))}
                </ul>
              )}
              {!loading && results.length > shown && (
                <div className="explore__more">
                  <p>{t("{shown} of {count} shown", { shown, count: results.length.toLocaleString("en") })}</p>
                  <button type="button" className="button" onClick={() => setShown((count) => count + PAGE_SIZE)}>
                    <ExpandMoreIcon aria-hidden="true" />
                    {t("Show {min} more", { min: Math.min(PAGE_SIZE, results.length - shown) })}
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        <AreaLinks type={type} country={country} areas={areas} towns={towns} area={area} />

        <Drawer
          anchor={!isWide ? "bottom" : LANGUAGE.isRightToLeft ? "left" : "right"}
          open={Boolean(openPlace)}
          onClose={closePlace}
          PaperProps={{ role: "dialog", "aria-modal": true, className: isWide ? "detail-sheet detail-sheet--side" : "detail-sheet", "aria-label": openPlace?.name }}
        >
          <button type="button" className="detail-sheet__close" aria-label={t("Close")} onClick={closePlace}>
            <CloseIcon />
          </button>
          {openPlace && <PlaceDetail key={openPlace.id} place={openPlace} />}
        </Drawer>
      </div>
    </>
  );
};

const ExplorePage = ({ type }) => {
  const { countryId, slug } = useParams();
  const [params] = useSearchParams();
  const country = COUNTRIES[countryId];
  if (!country) return <NotFound />;

  // Older links have the area after the "?".
  const { area: oldArea, ...rest } = Object.fromEntries(params);
  const oldPath = oldArea && listPath(type, countryId, oldArea, rest);
  if (oldPath && !new URLSearchParams(oldPath.split("?")[1]).has("area")) return <Navigate to={oldPath} replace />;

  // The key resets the search box and page size when the list changes.
  return <Explore key={`${type}-${countryId}`} type={type} country={country} pathArea={findArea(countryId, slug)} />;
};

export default ExplorePage;
