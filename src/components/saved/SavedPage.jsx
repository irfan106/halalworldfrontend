import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import CompareIcon from "@mui/icons-material/CompareArrows";
import { PAGES } from "../../lib/pageMeta";
import { COUNTRY_LIST } from "../../lib/countries";
import { placePath } from "../../lib/places";
import { useRecentPlaces } from "../../lib/recentPlaces";
import { toggleSaved, useSavedPlaces } from "../../lib/savedPlaces";
import usePageTitle from "../../lib/usePageTitle";
import { useWithExtras } from "../../lib/usePlaces";
import DishArt from "../explore/DishArt";
import PlaceCard from "../explore/PlaceCard";
import { MosqueIcon, PlanIcon, RestaurantIcon } from "../icons";
import SavedHead from "./SavedHead";
import UndoBar from "./UndoBar";
import { t } from "../../lib/i18n";

const MAX_COMPARE = 3;

const NothingSaved = () => {
  const recent = useWithExtras(useRecentPlaces()).slice(0, 3);
  return (
    <>
      <SavedHead title={t("Nothing saved yet")}>
        <p>{t("Tap the bookmark on a restaurant or mosque to pack it for your trip. No account needed.")}</p>
        <div className="saved-start">
          <Link className="button button--primary" to="/restaurants">
            <RestaurantIcon />
            {t("Browse restaurants")}
          </Link>
          <Link className="button" to="/mosques">
            <MosqueIcon />
            {t("Browse mosques")}
          </Link>
        </div>
      </SavedHead>
      <div className="wrap saved">
        {recent.length > 0 && (
          <section aria-labelledby="recent-title">
            <h2 id="recent-title">{t("You looked at these")}</h2>
            <ul className="place-cards">
              {recent.map((place) => (
                <PlaceCard key={place.id} place={place} to={placePath(place)} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
};

// Three plates to fill, one for each restaurant to compare.
const CompareTray = ({ chosen, onRemove }) => (
  <section className="compare-tray" aria-label={t("Restaurants to compare")}>
    <ul>
      {Array.from({ length: MAX_COMPARE }, (_, index) => {
        const place = chosen[index];
        return (
          <li key={place?.id || index} className={place ? undefined : "is-empty"}>
            <span className="compare-tray__plate">{place && <DishArt food={place.foods?.[0]?.key} />}</span>
            {place && (
              <>
                <span className="compare-tray__name">{place.name}</span>
                <button type="button" aria-label={t("Take {name} off", { name: place.name })} onClick={() => onRemove(place.id)}>
                  <CloseIcon aria-hidden="true" />
                </button>
              </>
            )}
          </li>
        );
      })}
    </ul>
    <p role="status" className={chosen.length > 1 ? "visually-hidden" : undefined}>
      {chosen.length === 1 ? t("Pick one more") : t("{count} restaurants picked", { count: chosen.length })}
    </p>
    {chosen.length > 1 && (
      <Link className="button button--search" to={`/saved/compare?ids=${chosen.map(({ id }) => id).join(",")}`}>
        <CompareIcon aria-hidden="true" />
        {t("Compare {count}", { count: chosen.length })}
      </Link>
    )}
  </section>
);

// Remembers the place that was just taken off the list, so it can be put back.
const useLastRemoved = (saved) => {
  const previous = useRef(saved);
  const [removed, setRemoved] = useState(null);
  useEffect(() => {
    const gone = previous.current.find((place) => !saved.some(({ id }) => id === place.id));
    if (gone) setRemoved(gone);
    else setRemoved((current) => (current && saved.some(({ id }) => id === current.id) ? null : current));
    previous.current = saved;
  }, [saved]);
  return [removed, () => setRemoved(null)];
};

const SavedPage = () => {
  usePageTitle(PAGES["/saved"].title);
  const stored = useSavedPlaces();
  const saved = useWithExtras(stored);
  const [removed, dismissRemoved] = useLastRemoved(stored);
  const [picked, setPicked] = useState([]);
  const restaurants = saved.filter((place) => place.type === "restaurants");
  const canCompare = restaurants.length > 1;
  const chosen = canCompare ? picked.map((id) => restaurants.find((place) => place.id === id)).filter(Boolean) : [];
  const isFull = chosen.length >= MAX_COMPARE;

  const toggle = (id) =>
    setPicked(() => {
      const current = chosen.map((place) => place.id);
      return current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    });

  const undo = removed && <UndoBar what={removed.name} onUndo={() => toggleSaved(removed)} onDismiss={dismissRemoved} />;

  if (saved.length === 0) {
    return (
      <>
        <NothingSaved />
        {undo}
      </>
    );
  }

  // Restaurants and prayer places in one country each get their own list.
  const groups = COUNTRY_LIST.flatMap((country) =>
    [
      ["restaurants", t("Eat in {name}", { name: country.name })],
      ["mosques", t("Pray in {name}", { name: country.name })],
    ].map(([type, title]) => ({
      key: `${type}-${country.code}`,
      type,
      title,
      places: saved.filter((place) => place.type === type && place.country === country.code),
    }))
  ).filter(({ places }) => places.length > 0);

  return (
    <>
      <SavedHead title={t("Saved places")}>
        <p>
          {saved.length === 1 ? t("One place packed for your trip.") : t("{count} places packed for your trip.", { count: saved.length })}{" "}
          {t("Kept on this device until you clear your browser data.")}
        </p>
        <div className="saved-start">
          <Link className="button button--primary" to="/saved/trip-plan">
            <PlanIcon />
            {t("Put them into days")}
          </Link>
        </div>
      </SavedHead>
      <div className="wrap saved">
        {groups.map(({ key, type, title, places }, index) => (
          <section key={key} aria-labelledby={key}>
            <div className="saved__title">
              <h2 id={key}>{title}</h2>
              {index === 0 && canCompare && <p>{t("Pick two or three restaurants to compare them.")}</p>}
            </div>
            <ul className="place-cards">
              {places.map((place) => {
                const isChosen = chosen.includes(place);
                return (
                  <PlaceCard key={place.id} place={place} to={placePath(place)} withArt={type === "restaurants"}>
                    {type === "restaurants" && canCompare && (
                      <label className="compare-tick">
                        <input
                          type="checkbox"
                          checked={isChosen}
                          disabled={!isChosen && isFull}
                          onChange={() => toggle(place.id)}
                          aria-label={t("Compare {name}", { name: place.name })}
                        />
                        <span>
                          {isChosen ? <CheckIcon aria-hidden="true" /> : <CompareIcon aria-hidden="true" />}
                          {t("Compare")}
                        </span>
                      </label>
                    )}
                  </PlaceCard>
                );
              })}
            </ul>
          </section>
        ))}
        {chosen.length > 0 && <CompareTray chosen={chosen} onRemove={toggle} />}
      </div>
      {undo}
    </>
  );
};

export default SavedPage;
