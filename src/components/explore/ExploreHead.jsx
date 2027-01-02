import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import NearMeIcon from "@mui/icons-material/NearMeOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { areaLabel } from "../../lib/areas";
import { COUNTRY_LIST } from "../../lib/countries";
import { usePosition } from "../../lib/geo";
import Dropdown from "../controls/Dropdown";
import { CountryScene } from "../home/HeroScene";
import { t } from "../../lib/i18n";

// Typing updates the list after a short pause, so the address bar and the
// list don't change on every key.
export const useSearchText = (query, onQuery) => {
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
      onQuery(text);
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  return [text, setText];
};

// The top of every list of places: country, search, area and "Near me".
const ExploreHead = ({
  title,
  country,
  countryLink,
  searchLabel,
  placeholder,
  query,
  onQuery,
  areas,
  area,
  onArea,
  isNear,
  onNear,
}) => {
  const [text, setText] = useSearchText(query, onQuery);
  const position = usePosition();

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

  return (
    <header className="explore-head">
      <div className="wrap">
        <div className="explore-head__top">
          <h1 className="explore-head__title">{title}</h1>
          <nav className="pills" aria-label={t("Country")}>
            {COUNTRY_LIST.map(({ code, name }) => (
              <Link key={code} to={countryLink(code)} aria-current={code === country.code ? "page" : undefined}>
                {name}
              </Link>
            ))}
          </nav>
        </div>
        <CountryScene country={country.code} />
        <div className="explore-search">
          <div className="search-field">
            <SearchIcon aria-hidden="true" />
            <input
              ref={searchBox}
              className="field"
              type="search"
              aria-label={searchLabel}
              aria-keyshortcuts="/"
              placeholder={placeholder}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </div>
          <Dropdown
            label={country.areaLabel}
            hideLabel
            options={[
              { value: "", label: t("{area}: all", { area: country.areaLabel }) },
              ...areas.map(([name, count]) => ({ value: name, label: areaLabel(name), note: count })),
              ...(area && !areas.some(([name]) => name === area) ? [{ value: area, label: areaLabel(area) }] : []),
            ]}
            value={area}
            onChange={onArea}
          />
          <button type="button" className="button button--search" onClick={onNear}>
            <NearMeIcon aria-hidden="true" />
            {position.status === "asking" ? t("Finding you…") : isNear ? t("Stop using location") : t("Near me")}
          </button>
        </div>
      </div>
    </header>
  );
};

export default ExploreHead;
