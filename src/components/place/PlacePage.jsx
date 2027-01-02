import React, { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import BackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import { areaLabel, findArea, listPath } from "../../lib/areas";
import { COUNTRIES } from "../../lib/countries";
import { placeTitle } from "../../lib/pageMeta";
import { useKeptPlace } from "../../lib/keptPlace";
import { readPageData } from "../../lib/pageData";
import { copyOf } from "../../lib/placeExtras";
import { placePath } from "../../lib/places";
import { addRecent } from "../../lib/recentPlaces";
import usePageTitle from "../../lib/usePageTitle";
import { usePlaces } from "../../lib/usePlaces";
import { useUpdated } from "../../lib/useUpdates";
import LoadingRows from "../explore/LoadingRows";
import ExplorePage from "../explore/ExplorePage";
import PlaceDetail from "../explore/PlaceDetail";
import NotFound from "../layout/NotFound";
import "../explore/explore.css";
import { t } from "../../lib/i18n";

const PlaceContent = ({ type, country, placeId }) => {
  const written = readPageData(placePath({ type, country: country.code, id: placeId }))?.place;
  const { place: sent, isClosed, isHidden } = useUpdated(written);
  const { places, closed, loading, error, refetch } = usePlaces(type, country.code, { skip: Boolean(written) });
  const kept = useKeptPlace(placeId);
  const isKept = Boolean(error) && !sent && Boolean(kept);
  const place = (isClosed ? undefined : sent) || places.find((item) => item.id === placeId) || (isKept ? kept : undefined);
  const shut = isClosed ? sent : closed.find((item) => item.id === placeId);
  usePageTitle(place ? placeTitle(place) : shut ? `${shut.name} has closed` : null);

  useEffect(() => {
    if (place) addRecent(place);
    // Only when a different place is opened, not when its details arrive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place?.id]);

  if (loading) {
    return (
      <div className="wrap place-page page-loading">
        <LoadingRows count={2} label={t("Loading this place")} />
      </div>
    );
  }
  if (error && !place) {
    return (
      <div className="wrap notice">
        <h1>{t("This place didn't load")}</h1>
        <p>{t("Check your internet connection, then try again.")}</p>
        <button type="button" className="button button--primary" onClick={() => refetch()}>
          <RefreshIcon aria-hidden="true" />
          {t("Try again")}
        </button>
      </div>
    );
  }
  if (shut) {
    const list = listPath(type, country.code, shut.area);
    return (
      <div className="wrap notice">
        <h1>{t("{name} has closed", { name: shut.name })}</h1>
        <p>{t("It has shut for good, so we took it off the list.")}</p>
        <Link className="button button--primary" to={list}>
          {t("See places in {name}", { name: shut.area ? areaLabel(shut.area) : country.name })}
        </Link>
      </div>
    );
  }
  if (!place || isHidden) return <NotFound />;

  return (
    <div className="wrap place-page">
      <nav className="breadcrumb" aria-label={t("Breadcrumb")}>
        <Link className="icon-link" to={`/${type}/${country.code}`}>
          <BackIcon aria-hidden="true" />
          {type === "restaurants" ? t("Restaurants in {name}", { name: country.name }) : t("Mosques in {name}", { name: country.name })}
        </Link>
        {place.area && <Link to={listPath(type, country.code, place.area)}>{areaLabel(place.area)}</Link>}
        {place.towns?.[0] && <Link to={listPath(type, country.code, place.towns[0])}>{areaLabel(place.towns[0])}</Link>}
      </nav>
      {isKept && (
        <p className="place-page__kept" role="status">
          {t("These details are from the last time you opened this place. They may have changed.")}
        </p>
      )}
      <PlaceDetail key={place.id} place={place} isPage />
    </div>
  );
};

const PlacePage = ({ type }) => {
  const { countryId, slug } = useParams();
  const country = COUNTRIES[countryId];
  if (!country) return <NotFound />;
  if (copyOf(slug)) return <Navigate to={`/${type}/${country.code}/${copyOf(slug)}`} replace />;
  return <PlaceContent type={type} country={country} placeId={slug} />;
};

// A country and an area show a list, anything longer is one place. They share a
// route, so picking an area keeps the list and the search box as they are.
export const ListOrPlace = ({ type }) => {
  const { countryId, slug } = useParams();
  return !slug || findArea(countryId, slug) ? <ExplorePage type={type} /> : <PlacePage type={type} />;
};

export default PlacePage;
