import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import BackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import { COUNTRIES } from "../../lib/countries";
import { addRecent } from "../../lib/recentPlaces";
import usePageTitle from "../../lib/usePageTitle";
import { usePlaces } from "../../lib/usePlaces";
import LoadingRows from "../explore/LoadingRows";
import PlaceDetail from "../explore/PlaceDetail";
import NotFound from "../layout/NotFound";
import "../explore/explore.css";

const PlaceContent = ({ type, country, placeId }) => {
  const { places, loading, error, refetch } = usePlaces(type, country.code);
  const place = places.find((item) => item.id === placeId);
  usePageTitle(place?.name || "");

  useEffect(() => {
    if (place) addRecent(place);
    // Only when a different place is opened, not when its details arrive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place?.id]);

  if (loading) {
    return (
      <div className="wrap place-page">
        <LoadingRows count={2} label="Loading this place" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="wrap notice">
        <h1>This place didn't load</h1>
        <p>Check your internet connection, then try again.</p>
        <button type="button" className="button button--primary" onClick={() => refetch()}>
          <RefreshIcon aria-hidden="true" />
          Try again
        </button>
      </div>
    );
  }
  if (!place) return <NotFound />;

  const areaPath = `/${type}/${country.code}${place.area ? `?area=${encodeURIComponent(place.area)}` : ""}`;
  return (
    <div className="wrap place-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link className="icon-link" to={`/${type}/${country.code}`}>
          <BackIcon aria-hidden="true" />
          {type === "restaurants" ? "Restaurants" : "Mosques"} in {country.name}
        </Link>
        {place.area && <Link to={areaPath}>{place.area}</Link>}
      </nav>
      <PlaceDetail key={place.id} place={place} isPage />
    </div>
  );
};

const PlacePage = ({ type }) => {
  const { countryId, placeId } = useParams();
  const country = COUNTRIES[countryId];
  return country ? <PlaceContent type={type} country={country} placeId={placeId} /> : <NotFound />;
};

export default PlacePage;
