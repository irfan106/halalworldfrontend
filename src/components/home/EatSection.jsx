import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import RefreshIcon from "@mui/icons-material/Refresh";
import heroFood from "../../assets/hero-food.jpg";
import { COUNTRIES, COUNTRY_LIST } from "../../lib/countries";
import { filterPlaces, isSuggestable, placePath } from "../../lib/places";
import { followsRules, useRules } from "../../lib/preferences";
import { usePlaces } from "../../lib/usePlaces";
import PlaceCard, { LoadingCards } from "../explore/PlaceCard";
import { RestaurantIcon } from "../icons";
import { t } from "../../lib/i18n";

const COUNT = 4;

// The places that state the most halal details, each from a different area,
// and a different set each day. Certified places fill the set if there are enough.
export const pickPlaces = (places, rules, day) => {
  const areas = new Set();
  const good = filterPlaces(places, {}).filter((place) => {
    if (!isSuggestable(place) || !followsRules(place, rules) || areas.has(place.area)) return false;
    areas.add(place.area);
    return true;
  });
  const certified = good.filter(({ facts }) => facts.certified === "yes");
  const pool = certified.length >= COUNT ? certified : good;
  const sets = Math.max(1, Math.floor(pool.length / COUNT));
  const start = (day % sets) * COUNT;
  return pool.slice(start, start + COUNT);
};

const today = () => Math.floor(Date.now() / (24 * 60 * 60 * 1000));

const EatSection = ({ country, onCountry, ready }) => {
  const rules = useRules();
  const { places, loading, error, refetch } = usePlaces("restaurants", country, { skip: !ready });
  const day = today();
  const picks = useMemo(() => pickPlaces(places, rules, day), [places, rules, day]);

  return (
    <section className="wrap home-section" aria-labelledby="eat-title">
      <div className="eat__head">
        <h2 id="eat-title">{t("Eat in {name}", { name: COUNTRIES[country].name })}</h2>
        <div className="pills" role="group" aria-label={t("Country")}>
          {COUNTRY_LIST.map(({ code, name }) => (
            <button key={code} type="button" aria-pressed={code === country} onClick={() => onCountry(code)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="eat">
        <div className="eat__photo">
          <img src={heroFood} alt={t("Naan, biryani, cauliflower curry and samosas on a shared table")} loading="lazy" />
          <Link className="button" to={`/restaurants/${country}`}>
            <RestaurantIcon />
            {places.length ? t("See all {count} restaurants", { count: places.length.toLocaleString("en") }) : t("See all restaurants")}
          </Link>
        </div>
        {!ready || loading ? (
          <LoadingCards count={COUNT} label={t("Loading restaurants")} />
        ) : error ? (
          <div className="eat__message">
            <p>{t("The restaurants didn't load. Check your internet connection, then try again.")}</p>
            <button type="button" className="button" onClick={() => refetch()}>
              <RefreshIcon aria-hidden="true" />
              {t("Try again")}
            </button>
          </div>
        ) : picks.length === 0 ? (
          <p className="eat__message">{t("No restaurant here says it meets all your halal rules.")}</p>
        ) : (
          <ul className="place-cards">
            {picks.map((place) => (
              <PlaceCard key={place.id} place={place} to={placePath(place)} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

// The clock on the home page ticks often, and this section doesn't need it.
export default React.memo(EatSection);
