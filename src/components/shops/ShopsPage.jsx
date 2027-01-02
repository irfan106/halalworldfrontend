import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import MapIcon from "@mui/icons-material/MapOutlined";
import ClockIcon from "@mui/icons-material/Schedule";
import { listHeading, listTitle } from "../../lib/pageMeta";
import { COUNTRIES } from "../../lib/countries";
import { distanceKm, POSITION_MESSAGES, requestPosition, usePosition } from "../../lib/geo";
import { mapPath } from "../../lib/nearby";
import { checkShopQuery, countProvinces, countShopTypes, filterShops, SHOP_TYPES } from "../../lib/shops";
import usePageTitle from "../../lib/usePageTitle";
import { usualShops } from "../../lib/usualKinds";
import Dropdown from "../controls/Dropdown";
import ExploreHead from "../explore/ExploreHead";
import PicturePicker from "../explore/PicturePicker";
import { LoadingCards } from "../explore/PlaceCard";
import SpellingNote from "../find/SpellingNote";
import NotFound from "../layout/NotFound";
import { GoodsArt, shopBackdrop } from "./ShopArt";
import ShopCard from "./ShopCard";
import "../explore/explore.css";
import "./shops.css";
import { t, tx } from "../../lib/i18n";

const PAGE_SIZE = 24;
// Fewer shops of a kind, or fewer kinds, isn't worth a picker.
const MIN_SHOPS = 3;
const MIN_TYPES = 2;

const SORTS = [
  { value: "city", label: t("City, A to Z") },
  { value: "name", label: t("Name, A to Z") },
  { value: "near", label: t("Nearest to me") },
];

const Shops = ({ country }) => {
  const title = listTitle("shops", country.code);
  usePageTitle(title);
  const [params, setParams] = useSearchParams();
  const [allShops, setAllShops] = useState(null);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(PAGE_SIZE);
  const position = usePosition();

  const query = params.get("q") || "";
  const area = params.get("area") || "";
  const type = SHOP_TYPES.some(({ key }) => key === params.get("type")) ? params.get("type") : "";
  const openNow = params.get("open") === "now";
  const sort = SORTS.some(({ value }) => value === params.get("sort")) ? params.get("sort") : "city";
  const isNear = sort === "near" && position.status === "ready";

  useEffect(() => {
    let active = true;
    import("../../data/shops.json")
      .then((module) => active && setAllShops(module.default))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  const shops = useMemo(() => (allShops || []).filter((shop) => shop.country === country.code), [allShops, country.code]);
  const areas = useMemo(() => countProvinces(shops), [shops]);
  const loading = !allShops && !failed;
  const types = useMemo(() => {
    // Until the counts are known the usual kinds are shown, so the page doesn't jump.
    if (loading) return usualShops(SHOP_TYPES, country.code);
    const listed = countShopTypes(shops).filter(({ count }) => count >= MIN_SHOPS);
    return listed.length >= MIN_TYPES ? listed : [];
  }, [shops, loading, country.code]);
  const hasHours = shops.filter(({ hours }) => hours).length >= MIN_SHOPS;
  const { search, corrected, suggestion } = useMemo(() => checkShopQuery(shops, query), [shops, query]);
  const results = useMemo(() => {
    const found = filterShops(shops, { query: search, area, type, openNow, sort }).map((shop) => ({
      shop,
      km: isNear ? distanceKm(position.coords, shop) : undefined,
    }));
    return isNear ? found.sort((a, b) => a.km - b.km) : found;
  }, [shops, search, area, type, openNow, sort, isNear, position.coords]);

  // Changing any filter starts the list again.
  const update = (changes) => {
    setShown(PAGE_SIZE);
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
        return next;
      },
      { replace: true }
    );
  };
  const showNearest = () => {
    requestPosition();
    update({ sort: "near" });
  };
  const hasFilters = Boolean(query || area || type || openNow);
  const clearFilters = () => update({ q: "", area: "", type: "", open: "" });

  return (
    <>
      <ExploreHead
        title={listHeading("shops", country.code)}
        country={country}
        countryLink={(code) => `/shops/${code}`}
        searchLabel={t("Search shops by name or city")}
        placeholder={t("Shop name or city")}
        query={query}
        onQuery={(value) => update({ q: value })}
        areas={areas}
        area={area}
        onArea={(value) => update({ area: value })}
        isNear={isNear}
        onNear={() => (isNear ? update({ sort: "" }) : showNearest())}
      />

      <div className="wrap explore">
        {types.length > 0 && (
          <PicturePicker
            title={t("What do you need?")}
            options={types.map((item) => ({
              ...item,
              backdrop: shopBackdrop(item.key),
              art: <GoodsArt type={item.key} />,
            }))}
            value={type}
            onChange={(value) => update({ type: value })}
          />
        )}

        <section aria-label={t("Results")}>
          <SpellingNote query={query} corrected={corrected} suggestion={suggestion} onPick={(value) => update({ q: value })} />
          {sort === "near" && POSITION_MESSAGES[position.status] && (
            <p className="explore__message" role="alert">{POSITION_MESSAGES[position.status]}</p>
          )}

          {failed ? (
            <div className="notice">
              <h2>{t("The list didn't load")}</h2>
              <p>{t("Check your internet connection, then reload the page.")}</p>
            </div>
          ) : (
            <>
              <div className="explore__count shops__count">
                <p role="status">{loading ? t("Loading shops…") : results.length === 1 ? t("1 shop") : t("{count} shops", { count: results.length })}</p>
                {hasHours && (
                  <button
                    type="button"
                    className="filter-chip"
                    aria-pressed={openNow}
                    onClick={() => update({ open: openNow ? "" : "now" })}
                  >
                    <ClockIcon aria-hidden="true" />
                    {t("Open now")}
                  </button>
                )}
                {hasFilters && (
                  <button type="button" className="text-button" onClick={clearFilters}>
                    <CloseIcon aria-hidden="true" />
                    {t("Clear search and filters")}
                  </button>
                )}
                {results.length > 0 && (
                  <Link
                    className="button"
                    to={mapPath("shops", country.code, area || search ? results.map(({ shop }) => shop) : [], openNow)}
                  >
                    <MapIcon aria-hidden="true" />
                    {t("Map")}
                  </Link>
                )}
                <Dropdown
                  label={t("Sort by")}
                  hideLabel
                  options={SORTS}
                  value={sort}
                  onChange={(value) => (value === "near" ? showNearest() : update({ sort: value === "city" ? "" : value }))}
                />
              </div>
              <p className="shops__label-note">
                {tx("Not everything on the shelf will be halal. Read each label, or <a>check the ingredients</a>.", {
                  a: (words) => <Link key="a" to="/numbers">{words}</Link>,
                })}
                {openNow && " " + t("Shops that don't list their hours are left out.")}
              </p>

              {loading ? (
                <LoadingCards count={6} kind="shop" withArt />
              ) : results.length === 0 ? (
                <div className="notice">
                  <h2>{query ? t("No shops for “{query}”", { query }) : openNow ? t("No shops we know to be open now") : t("No shops found")}</h2>
                  <p>
                    {tx("Know one? <a>Suggest it</a> and we'll add it.", { a: (words) => <Link key="a" to="/contact?type=addition">{words}</Link> })}
                  </p>
                  {hasFilters && (
                    <button type="button" className="button button--primary" onClick={clearFilters}>
                      <CloseIcon aria-hidden="true" />
                      {t("Show all {count} shops", { count: shops.length })}
                    </button>
                  )}
                </div>
              ) : (
                <ul className="place-cards">
                  {results.slice(0, shown).map(({ shop, km }) => (
                    <ShopCard key={shop.id} shop={shop} km={km} />
                  ))}
                </ul>
              )}
              {results.length > shown && (
                <div className="explore__more">
                  <p>{t("{shown} of {count} shown", { shown, count: results.length })}</p>
                  <button type="button" className="button" onClick={() => setShown((count) => count + PAGE_SIZE)}>
                    <ExpandMoreIcon aria-hidden="true" />
                    {t("Show {min} more", { min: Math.min(PAGE_SIZE, results.length - shown) })}
                  </button>
                </div>
              )}
              <p className="shops__source">
                {tx("Shops come from <a>OpenStreetMap</a>, where volunteers mark them as selling halal food.", {
                  a: (words) => (
                    <a key="a" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">{words}</a>
                  ),
                })}
              </p>
            </>
          )}
        </section>
      </div>
    </>
  );
};

const ShopsPage = () => {
  const country = COUNTRIES[useParams().countryId];
  return country ? <Shops key={country.code} country={country} /> : <NotFound />;
};

export default ShopsPage;
