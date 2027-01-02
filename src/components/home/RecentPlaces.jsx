import React from "react";
import { Link } from "react-router-dom";
import ClearIcon from "@mui/icons-material/Close";
import { COUNTRIES } from "../../lib/countries";
import { describeFact, FACTS, isMosque, placePath } from "../../lib/places";
import { clearRecent, useRecentPlaces } from "../../lib/recentPlaces";
import { useWithExtras } from "../../lib/usePlaces";
import SaveButton from "../explore/SaveButton";
import { FactIcon, MosqueIcon, PrayerRoomIcon, RestaurantIcon } from "../icons";
import { t } from "../../lib/i18n";

const COUNT = 3;
const CERTIFIED = FACTS.find(({ key }) => key === "certified");

const kindOf = (place) => {
  if (place.type === "restaurants") return [RestaurantIcon, t("Restaurant")];
  return isMosque(place) ? [MosqueIcon, t("Mosque")] : [PrayerRoomIcon, t("Prayer room")];
};

// A way back, so each place says only what it is and where.
const RecentPlace = ({ place }) => {
  const [Icon, kind] = kindOf(place);
  const country = COUNTRIES[place.country]?.name;
  const [certified, tone] = describeFact(place, CERTIFIED);
  return (
    <li>
      <span className="recent__icon">
        <Icon />
      </span>
      <div>
        <h3>
          <Link to={placePath(place)}>{place.name}</Link>
        </h3>
        <p>{[place.area, country].filter(Boolean).join(", ")}</p>
        <p className="recent__fact">
          {place.type === "restaurants" ? (
            <span className={`fact fact--${tone}`}>
              <FactIcon fact="certified" value={place.facts.certified} />
              {certified}
            </span>
          ) : (
            kind
          )}
        </p>
      </div>
      <SaveButton place={place} compact />
    </li>
  );
};

const RecentPlaces = () => {
  const recent = useWithExtras(useRecentPlaces());
  if (recent.length === 0) return null;
  return (
    <section className="wrap recent" aria-labelledby="recent-title">
      <div className="recent__head">
        <h2 id="recent-title">{t("Recently viewed")}</h2>
        <button type="button" className="text-button" onClick={clearRecent}>
          <ClearIcon aria-hidden="true" />
          {t("Clear list")}
        </button>
      </div>
      <ul className="recent__list">
        {recent.slice(0, COUNT).map((place) => (
          <RecentPlace key={place.id} place={place} />
        ))}
      </ul>
    </section>
  );
};

export default RecentPlaces;
