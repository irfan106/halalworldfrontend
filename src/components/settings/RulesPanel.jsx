import React, { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import { COUNTRIES } from "../../lib/countries";
import { FILTERS, matchesFilters } from "../../lib/places";
import { clearRules, setTextSize, TEXT_SIZES, toggleRule, useRules, useTextSize } from "../../lib/preferences";
import { readJson } from "../../lib/storage";
import { usePlaces } from "../../lib/usePlaces";
import DishArt from "../explore/DishArt";
import RuleArt from "./RuleArt";
import "./settings.css";

const PLATES = ["ramen", "turkish", "sushi", "indian", "vegan", "japanese", "arab", "asian", "cafe", "western"];

// The country on the page behind this panel, or the last one looked at.
const useCountry = () => {
  const { pathname, search } = useLocation();
  const chosen = [
    new URLSearchParams(search).get("country"),
    ...pathname.split("/"),
    readJson("halalworld.country", "jp"),
    "jp",
  ].find((code) => Object.hasOwn(COUNTRIES, code));
  return COUNTRIES[chosen];
};

const describeMatches = (matches, total, hasRules, name) => {
  if (!hasRules) return [total.toLocaleString("en"), `restaurants in ${name}. No rules yet, so you see them all.`];
  if (matches === 0) return ["0", `restaurants in ${name} say they meet all of this. Try turning one off.`];
  return [
    matches.toLocaleString("en"),
    `of ${total.toLocaleString("en")} restaurants in ${name} say they meet ${matches === total ? "this" : "your rules"}.`,
  ];
};

// Ten plates stand for all the restaurants. A rule clears the ones it rules out.
const Table = ({ matches, total, ready, hasRules, name }) => {
  const full = matches === 0 ? 0 : Math.max(1, Math.round((matches / total) * PLATES.length));
  const [count, text] = describeMatches(matches, total, hasRules, name);
  return (
    <div className="rules-table">
      <div className="rules-table__plates" aria-hidden="true">
        {PLATES.map((food, index) => (
          <span key={food} className={!ready || index < full ? undefined : "is-empty"}>
            <DishArt food={food} />
          </span>
        ))}
      </div>
      <p role="status">
        {ready ? (
          <>
            <strong>{count}</strong> <span>{text}</span>
          </>
        ) : (
          <span>Choose what matters to you.</span>
        )}
      </p>
    </div>
  );
};

const RulesPanel = ({ onClose }) => {
  const rules = useRules();
  const textSize = useTextSize();
  const country = useCountry();
  const { places, loading } = usePlaces("restaurants", country.code);
  const ready = !loading && places.length > 0;

  const matches = useMemo(() => places.filter((place) => matchesFilters(place, rules)).length, [places, rules]);
  const counts = useMemo(
    () => new Map(FILTERS.map(({ key }) => [key, places.filter((place) => matchesFilters(place, [key])).length])),
    [places]
  );

  return (
    <>
      <div className="settings__head">
        <h2 id="settings-title">My halal rules</h2>
        <button type="button" className="menu-button" aria-label="Close" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>

      <Table matches={matches} total={places.length} ready={ready} hasRules={rules.length > 0} name={country.name} />

      <section className="rule-tiles" role="group" aria-labelledby="rules-title">
        <div className="rule-tiles__head">
          <h3 id="rules-title">Only show me places with</h3>
          {rules.length > 0 && (
            <button type="button" className="text-button" onClick={clearRules}>
              Turn all off
            </button>
          )}
        </div>
        <div className="rule-tiles__grid">
          {FILTERS.map(({ key, label }) => (
            <label key={key}>
              <input type="checkbox" checked={rules.includes(key)} onChange={() => toggleRule(key)} />
              <RuleArt rule={key} />
              <span>
                <strong>{label}</strong>
                {ready && <small>{`${counts.get(key).toLocaleString("en")} places`}</small>}
              </span>
              <CheckIcon className="rule-tiles__tick" aria-hidden="true" />
            </label>
          ))}
        </div>
      </section>
      <p className="settings__note">
        Your rules apply to every list, route and city guide. Places that haven't stated a detail are left out.
      </p>

      <fieldset className="text-sizes">
        <legend>Text size</legend>
        <div>
          {TEXT_SIZES.map(([size, label]) => (
            <label key={size}>
              <input type="radio" name="text-size" checked={textSize === size} onChange={() => setTextSize(size)} />
              <span>
                <b aria-hidden="true">Aa</b>
                {label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="settings__note">These choices stay on this device.</p>

      <div className="settings__foot">
        {ready && matches > 0 ? (
          <Link className="button button--primary" to={`/restaurants/${country.code}`} onClick={onClose}>
            {matches === 1 ? "Show 1 restaurant" : `Show ${matches.toLocaleString("en")} restaurants`}
          </Link>
        ) : (
          <button type="button" className="button button--primary" onClick={onClose}>
            <CheckIcon aria-hidden="true" />
            Done
          </button>
        )}
      </div>
    </>
  );
};

export default RulesPanel;
