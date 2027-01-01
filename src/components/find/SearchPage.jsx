import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import NearMeIcon from "@mui/icons-material/NearMeOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import { airportPath } from "../../data/airports";
import { COUNTRIES, COUNTRY_LIST } from "../../lib/countries";
import { requestPosition } from "../../lib/geo";
import { PAGES } from "../../lib/pageMeta";
import { describeRules, useRules } from "../../lib/preferences";
import { buildCorpus, searchAll } from "../../lib/searchAll";
import { useAdditives } from "../../lib/useAdditives";
import { usePlaceIndex } from "../../lib/usePlaceIndex";
import usePageTitle from "../../lib/usePageTitle";
import { useSearchText } from "../explore/ExploreHead";
import { LoadingCards } from "../explore/PlaceCard";
import { CountryScene } from "../home/HeroScene";
import { AirportIcon, CityIcon } from "../icons";
import { AdditiveCard } from "../ingredients/Additive";
import PlaceRow from "./PlaceRow";
import SpellingNote from "./SpellingNote";
import "../explore/explore.css";
import "../ingredients/ingredients.css";
import "./find.css";

const FIRST = 6;
const MORE = 24;
const NO_ADDITIVES = [];
const NOTHING = { corrected: "", suggestion: "", groups: [], parts: [], total: 0 };

const EXAMPLES = ["Ramen Tokyo", "Mosque Seoul", "Halal meat Toronto", "Narita", "E471", "Gelatin"];

const TITLES = {
  cities: "Cities and areas",
  restaurants: "Restaurants",
  mosques: "Mosques and prayer rooms",
  shops: "Halal shops",
  airports: "Airports",
  additives: "E-numbers",
  pages: "Pages",
};

const count = (number, one, many) => `${number.toLocaleString("en")} ${number === 1 ? one : many}`;

const CityCard = ({ city }) => (
  <li className="find-city">
    <span className="find-icon find-icon--city">
      <CityIcon />
    </span>
    <div>
      <h3>{city.title}</h3>
      <p>{city.where}</p>
      <p className="find-row__links">
        {city.restaurants > 0 && <Link to={city.links.restaurants}>{count(city.restaurants, "restaurant", "restaurants")}</Link>}
        {city.mosques > 0 && <Link to={city.links.mosques}>{count(city.mosques, "place to pray", "places to pray")}</Link>}
        {city.guide && <Link to={`/trip/guides/${city.guide}`}>City guide</Link>}
      </p>
    </div>
  </li>
);

const LinkCard = ({ to, title, text, Icon = SearchIcon }) => (
  <li className="find-city">
    <span className="find-icon find-icon--city">
      <Icon />
    </span>
    <div>
      <h3>
        <Link to={to}>{title}</Link>
      </h3>
      <p>{text}</p>
    </div>
  </li>
);

const renderItem = {
  cities: (city) => <CityCard key={city.key} city={city} />,
  restaurants: (place) => <PlaceRow key={place.id} kind="restaurants" item={place} />,
  mosques: (place) => <PlaceRow key={place.id} kind="mosques" item={place} />,
  shops: (shop) => <PlaceRow key={shop.id} kind="shops" item={shop} />,
  airports: (airport) => (
    <LinkCard
      key={airport.code}
      to={airportPath(airport)}
      title={`${airport.name} Airport`}
      text="Prayer rooms and halal food"
      Icon={AirportIcon}
    />
  ),
  additives: (additive) => <AdditiveCard key={additive.code} additive={additive} />,
  pages: ({ to, title, description }) => <LinkCard key={to} to={to} title={title} text={description} />,
};

const Group = ({ kind, items }) => {
  const [shown, setShown] = useState(FIRST);
  const left = items.length - shown;
  return (
    <section className="find-group" aria-labelledby={`found-${kind}`}>
      <h2 id={`found-${kind}`}>
        {TITLES[kind]} <span>{items.length.toLocaleString("en")}</span>
      </h2>
      <ul className={kind === "additives" ? "place-cards additive-cards" : "find-list"}>
        {items.slice(0, shown).map(renderItem[kind])}
      </ul>
      {left > 0 && (
        <button type="button" className="button" onClick={() => setShown((current) => current + MORE)}>
          <ExpandMoreIcon aria-hidden="true" />
          {`Show ${Math.min(MORE, left)} more`}
        </button>
      )}
    </section>
  );
};

const SearchPage = () => {
  const [params, setParams] = useSearchParams();
  const query = (params.get("q") || "").trim();
  const country = COUNTRIES[params.get("in")]?.code || "";
  const rules = useRules();
  const rulesOff = params.get("rules") === "off";
  const { index, failed, retry } = usePlaceIndex();
  const { additives: loadedAdditives, loading: additivesLoading } = useAdditives();
  const additives = additivesLoading ? NO_ADDITIVES : loadedAdditives;
  // Visits are counted with the page's title, so what someone typed stays out of it.
  usePageTitle(PAGES["/search"].title);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true });
  };
  const [text, setText] = useSearchText(query, (value) => update({ q: value.trim() }));

  // Arriving from the menu, the next thing is always to type.
  useEffect(() => {
    if (!query) document.getElementById("search-all")?.focus({ preventScroll: true });
    // Only when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const corpus = useMemo(() => index && buildCorpus({ ...index, additives }), [index, additives]);
  const filters = rulesOff ? NO_ADDITIVES : rules;
  const { corrected, suggestion, groups, parts, total } = useMemo(
    () => (corpus && query ? searchAll(corpus, query, { country, filters }) : NOTHING),
    // `filters` is a new list each time, with the same words in it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [corpus, query, country, filters.join()]
  );
  const isLoading = !corpus && !failed;

  return (
    <>
      <header className="explore-head">
        <div className="wrap">
          <div className="explore-head__top">
            <h1 className="explore-head__title">Search everything</h1>
            <nav className="pills" aria-label="Country">
              {[{ code: "", name: "All" }, ...COUNTRY_LIST].map(({ code, name }) => {
                const next = new URLSearchParams(params);
                if (code) next.set("in", code);
                else next.delete("in");
                return (
                  <Link key={name} to={`?${next}`} replace state={{ keepScroll: true }} aria-current={code === country ? "page" : undefined}>
                    {name}
                  </Link>
                );
              })}
            </nav>
          </div>
          <CountryScene country={country || "jp"} />
          <form
            className="explore-search explore-search--all"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              update({ q: text.trim() });
            }}
          >
            <div className="search-field">
              <SearchIcon aria-hidden="true" />
              <input
                id="search-all"
                className="field"
                type="search"
                aria-label="Search restaurants, mosques, shops, cities and E-numbers"
                placeholder="Place, dish, city or E-number"
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
            </div>
            <Link to="/near" className="button button--search" onClick={requestPosition}>
              <NearMeIcon aria-hidden="true" />
              Near me
            </Link>
          </form>
        </div>
      </header>

      <div className="wrap explore find">
        {!query ? (
          <section className="find-start" aria-labelledby="find-start">
            <h2 id="find-start">Try one of these</h2>
            <div className="pills">
              {EXAMPLES.map((example) => (
                <button key={example} type="button" onClick={() => update({ q: example })}>
                  {example}
                </button>
              ))}
            </div>
            <p>It's fine if you aren't sure how to spell it.</p>
          </section>
        ) : failed ? (
          <div className="notice">
            <h2>The search didn't load</h2>
            <p>Check your internet connection, then try again.</p>
            <button type="button" className="button button--primary" onClick={retry}>
              <RefreshIcon aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : isLoading ? (
          <LoadingCards count={6} label="Searching" kind="shop" />
        ) : (
          <>
            <p className="find-count" role="status">
              {total > 0 && `${count(total, "result", "results")} for “${corrected || query}”`}
            </p>
            <SpellingNote query={query} corrected={corrected} suggestion={suggestion} onPick={(value) => update({ q: value })} />
            {rules.length > 0 && (
              <p className="explore__message">
                {rulesOff
                  ? "Your halal rules are off for this search. "
                  : `Your halal rules are on for restaurants: ${describeRules(rules)}. `}
                <button type="button" className="text-button" onClick={() => update({ rules: rulesOff ? "" : "off" })}>
                  {rulesOff ? "Turn them back on" : "Show everything this time"}
                </button>
              </p>
            )}
            {groups.map(({ key, items }) => (
              <Group key={`${key} ${query} ${country}`} kind={key} items={items} />
            ))}
            {total === 0 && (
              <div className="notice">
                <h2>{`Nothing found for “${query}”${country ? ` in ${COUNTRIES[country].name}` : ""}`}</h2>
                {parts.length > 0 && (
                  <>
                    <p>No single place has all of those words. These find something:</p>
                    <div className="notice__options">
                      {parts.map(({ word, count: found }) => (
                        <button key={word} type="button" className="button" onClick={() => update({ q: word })}>
                          {`${word} (${found.toLocaleString("en")})`}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <p>
                  {parts.length === 0 && "Try fewer words, or only the city. "}
                  Know a place we're missing?{" "}
                  <Link to="/contact?type=addition">Suggest it</Link>.
                </p>
                {country && (
                  <button type="button" className="button button--primary" onClick={() => update({ in: "" })}>
                    Search all three countries
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default SearchPage;
