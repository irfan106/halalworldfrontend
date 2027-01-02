import React from "react";
import { Link } from "react-router-dom";
import { describeDistance, nearest } from "../../lib/geo";
import { followsRules, useRules } from "../../lib/preferences";
import { halalScore, isSuggestable, placePath } from "../../lib/places";
import { usePlaces } from "../../lib/usePlaces";
import { CertifiedIcon } from "../icons";
import { t } from "../../lib/i18n";

// Restaurants show where to pray, and mosques show where to eat.
const NearbyPlaces = ({ place }) => {
  const wantsFood = place.type === "mosques";
  const rules = useRules();
  const { places, loading } = usePlaces(wantsFood ? "restaurants" : "mosques", place.country, {
    skip: !place.coords,
  });
  if (!place.coords) return null;

  const found = nearest(
    wantsFood ? places.filter((item) => isSuggestable(item) && followsRules(item, rules)) : places,
    place.coords,
    { limit: wantsFood ? 12 : 2, maxKm: wantsFood ? 2 : 15 }
  )
    .sort((a, b) => (wantsFood ? halalScore(b.place) - halalScore(a.place) || a.km - b.km : 0))
    .slice(0, 3);

  return (
    <section className="nearby">
      <h3>{wantsFood ? t("Eat nearby") : t("Pray nearby")}</h3>
      {loading ? (
        <p role="status">{t("Looking nearby…")}</p>
      ) : found.length === 0 ? (
        <p>{wantsFood ? t("No matching restaurants listed within 2 km.") : t("No mosque listed within 15 km.")}</p>
      ) : (
        <ul>
          {found.map(({ place: item, km }) => (
            <li key={item.id}>
              <Link to={placePath(item)}>{item.name}</Link>
              <span>
                {describeDistance(km, item.isApproximate || place.isApproximate)}
                {wantsFood && item.facts.certified === "yes" && (
                  <span className="fact fact--good">
                    <CertifiedIcon />
                    {t("Halal certified")}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default NearbyPlaces;
