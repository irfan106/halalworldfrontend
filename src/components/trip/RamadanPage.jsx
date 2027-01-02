import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import NearMeIcon from "@mui/icons-material/NearMeOutlined";
import { CITIES } from "../../data/cities";
import { CITY_OPTIONS } from "../../data/cityOptions";
import { listPath } from "../../lib/areas";
import { ramadanPath, ramadanTitle } from "../../lib/pageMeta";
import { distanceKm, nearest, POSITION_MESSAGES, requestPosition, usePosition } from "../../lib/geo";
import { isOpenAt, localClock, timeZoneOf } from "../../lib/hours";
import { describeWait } from "../../lib/localDay";
import { followsRules, useRules } from "../../lib/preferences";
import { halalScore, isSuggestable, placePath } from "../../lib/places";
import { addDays, dateAt, defaultMethod, formatDate, formatTime, METHODS, prayerTimes, ramadanDates } from "../../lib/prayer";
import useNow from "../../lib/useNow";
import usePageTitle from "../../lib/usePageTitle";
import { usePlaces } from "../../lib/usePlaces";
import Dropdown from "../controls/Dropdown";
import PlaceCard, { LoadingCards } from "../explore/PlaceCard";
import { CalendarIcon } from "../icons";
import NotFound from "../layout/NotFound";
import Moon from "./Moon";
import RamadanScene from "./RamadanScene";
import "../explore/explore.css";
import "./ramadan.css";

const MINUTE = 60 * 1000;
const METHOD_OPTIONS = Object.entries(METHODS).map(([value, label]) => ({ value, label }));

const minutesBetween = (from, to) => Math.max(1, Math.ceil((to - from) / MINUTE));

const Fast = ({ number, day, times, timeZone, countdown }) => {
  const length = describeWait(Math.round((times.maghrib - times.fajr) / MINUTE));
  return (
    <section className="fast" aria-label={`Day ${number}`} aria-live={countdown ? undefined : "polite"}>
      <div className="fast__day">
        <h2>{`Day ${number}, ${formatDate(day)}`}</h2>
        <p>{countdown || `${length} of fasting`}</p>
      </div>
      <dl>
        <div>
          <dt>Suhoor ends</dt>
          <dd>{formatTime(times.fajr, timeZone)}</dd>
        </div>
        <div className="fast__iftar">
          <dt>Iftar</dt>
          <dd>{formatTime(times.maghrib, timeZone)}</dd>
        </div>
      </dl>
    </section>
  );
};

const WhereToEat = ({ city, day, times, timeZone }) => {
  const { places, loading, error } = usePlaces("restaurants", city.country);
  const rules = useRules();
  const [choice, setChoice] = useState(null);

  const groups = useMemo(() => {
    const suitable = nearest(
      places.filter((place) => isSuggestable(place) && followsRules(place, rules)),
      city.coords,
      { limit: 400, maxKm: 12 }
    ).sort((a, b) => halalScore(b.place) - halalScore(a.place) || a.km - b.km);

    const openAt = (date) => {
      const { day: weekday, minutes } = localClock(timeZone, date);
      return suitable.filter(({ place }) => place.hours && isOpenAt(place.hours, weekday, minutes));
    };
    const afterIftar = new Date(times.maghrib.getTime() + 15 * MINUTE);
    const beforeFajr = new Date(times.fajr.getTime() - 60 * MINUTE);
    return [
      { key: "iftar", label: "Open at iftar", items: openAt(afterIftar), note: `Open at ${formatTime(afterIftar, timeZone)}` },
      { key: "suhoor", label: "Open for suhoor", items: openAt(beforeFajr), note: `Open at ${formatTime(beforeFajr, timeZone)}` },
      { key: "ask", label: "Hours not listed", items: suitable.filter(({ place }) => !place.hours), note: "Call for hours" },
    ].filter(({ items }) => items.length > 0);
  }, [places, rules, city, times, timeZone]);

  const shown = groups.find(({ key }) => key === choice) || groups[0];
  const seeAll = listPath("restaurants", city.country, city.area);

  return (
    <section className="ramadan-food" aria-labelledby="ramadan-food-title">
      <h2 id="ramadan-food-title">Where to eat on {formatDate(day)}</h2>
      {loading ? (
        <LoadingCards count={3} label="Loading restaurants" />
      ) : error ? (
        <p>The restaurants didn't load. Check your internet connection, then reload the page.</p>
      ) : !shown ? (
        <p>
          No restaurant within 12 km states that it meets your halal rules.{" "}
          <Link to={seeAll}>See all restaurants in {city.area}</Link>
        </p>
      ) : (
        <>
          <p>These are their usual hours. Many change them in Ramadan, so call first.</p>
          <div className="pills" role="group" aria-label="When it's open">
            {groups.map(({ key, label, items }) => (
              <button key={key} type="button" aria-pressed={key === shown.key} onClick={() => setChoice(key)}>
                {`${label} (${items.length})`}
              </button>
            ))}
          </div>
          <ul className="place-cards">
            {shown.items.slice(0, 6).map(({ place, km }) => (
              <PlaceCard key={place.id} place={place} km={km} hoursNote={shown.note} to={placePath(place)} />
            ))}
          </ul>
          <Link className="button" to={seeAll}>
            See all restaurants in {city.area}
          </Link>
        </>
      )}
    </section>
  );
};

const CityLinks = ({ current }) => (
  <nav className="ramadan-cities" aria-labelledby="ramadan-cities-title">
    <h2 id="ramadan-cities-title">Ramadan times in other cities</h2>
    <div className="pills">
      {CITIES.filter(({ id }) => id !== current).map((city) => (
        <Link key={city.id} to={ramadanPath(city)}>{city.name}</Link>
      ))}
    </div>
  </nav>
);

const Ramadan = ({ city, isNamed }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const method = METHODS[params.get("method")] ? params.get("method") : defaultMethod(city.country);
  const position = usePosition();
  const now = useNow();
  const [wantsPosition, setWantsPosition] = useState(false);
  const [picked, setPicked] = useState(null);

  const open = (id, chosen) =>
    navigate(`${ramadanPath({ id })}${chosen ? `?method=${chosen}` : ""}`, { replace: true, state: { keepScroll: true } });

  // Choose the closest city once the visitor shares where they are.
  useEffect(() => {
    if (!wantsPosition || position.status !== "ready") return;
    const [closest] = [...CITIES].sort(
      (a, b) => distanceKm(position.coords, a.coords) - distanceKm(position.coords, b.coords)
    );
    setWantsPosition(false);
    navigate(ramadanPath(closest), { replace: true, state: { keepScroll: true } });
  }, [wantsPosition, position, navigate]);

  const timeZone = timeZoneOf(city);
  const todayTime = dateAt(timeZone, 0, now).getTime();
  const { year, days } = useMemo(() => ramadanDates(new Date(todayTime)), [todayTime]);
  usePageTitle(ramadanTitle(days[0].getFullYear(), isNamed && city));
  const month = useMemo(
    () => days.map((day) => ({ day, times: prayerTimes(city.coords, day, method) })),
    [days, city, method]
  );

  const todayIndex = days.findIndex((day) => day.getTime() === todayTime);
  const isRamadan = todayIndex >= 0;
  const index = Math.min(picked ?? Math.max(0, todayIndex), days.length - 1);
  const { day, times } = month[index];

  // Only today counts down: to the end of suhoor, then to iftar.
  let countdown = null;
  if (isRamadan && index === todayIndex) {
    if (now < times.fajr) countdown = `Suhoor ends in ${describeWait(minutesBetween(now, times.fajr))}`;
    else if (now < times.maghrib) countdown = `Iftar in ${describeWait(minutesBetween(now, times.maghrib))}`;
    else countdown = "Today's fast is over";
  }
  const eid = addDays(days[days.length - 1], 1);
  const daysLeft = Math.round((days[0].getTime() - todayTime) / (24 * 60 * MINUTE));

  return (
    <>
      <header className="explore-head ramadan-head">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>Ramadan in {city.name}</h1>
            <p>
              {isRamadan
                ? `It's day ${todayIndex + 1} of Ramadan ${year}.`
                : `Ramadan ${year} should start around ${formatDate(days[0])}, in ${daysLeft} ${daysLeft === 1 ? "day" : "days"}.`}{" "}
              The moon sighting can move it by a day.
            </p>
            <div className="ramadan-controls">
              <Dropdown
                label="City"
                options={CITY_OPTIONS}
                value={city.id}
                onChange={(value) => open(value)}
              />
              <Dropdown
                label="Calculation method"
                options={METHOD_OPTIONS}
                value={method}
                onChange={(value) => open(city.id, value)}
              />
              <button
                type="button"
                className="button"
                onClick={() => {
                  setWantsPosition(true);
                  requestPosition();
                }}
              >
                <NearMeIcon aria-hidden="true" />
                {position.status === "asking" ? "Finding you…" : "Closest city to me"}
              </button>
            </div>
            {POSITION_MESSAGES[position.status] && <p role="alert">{POSITION_MESSAGES[position.status]}</p>}
          </div>
          <RamadanScene />
        </div>
      </header>

      <div className="wrap ramadan">
        <div>
          <Fast number={index + 1} day={day} times={times} timeZone={timeZone} countdown={countdown} />
          <h2>All {days.length} days</h2>
          <p>
            Choose a day to see who's open. Times are for the city centre, so follow your local
            mosque where you can.
          </p>
          <Link className="button ramadan__calendar" to={`/prayer-calendar?show=ramadan&city=${city.id}&method=${method}`}>
            <CalendarIcon />
            Add all {days.length} days to your calendar
          </Link>
          <ol className="moons">
            {month.map((item, itemIndex) => (
              <li key={item.day.toISOString()}>
                <button
                  type="button"
                  aria-pressed={itemIndex === index}
                  aria-current={itemIndex === todayIndex ? "date" : undefined}
                  onClick={() => setPicked(itemIndex)}
                >
                  <Moon day={itemIndex + 1} />
                  <span className="moons__date">
                    <strong>{itemIndex === todayIndex ? "Today" : `Day ${itemIndex + 1}`}</strong>
                    {formatDate(item.day)}
                  </span>
                  <span className="moons__times">
                    <span className="visually-hidden">Suhoor ends</span> {formatTime(item.times.fajr, timeZone)}{" "}
                    <span aria-hidden="true">to</span> <span className="visually-hidden">, iftar</span>{" "}
                    {formatTime(item.times.maghrib, timeZone)}
                  </span>
                </button>
              </li>
            ))}
            {/* Fills the place after day 29, or a row of its own after day 30. */}
            <li className={days.length % 2 ? "moons__eid" : "moons__eid moons__eid--row"}>
              <strong>Eid al-Fitr</strong>
              Around {formatDate(eid)}
            </li>
          </ol>
        </div>
        <WhereToEat city={city} day={day} times={times} timeZone={timeZone} />
        <CityLinks current={city.id} />
      </div>
    </>
  );
};

const RamadanPage = () => {
  const { cityId } = useParams();
  const [params] = useSearchParams();
  // Older links chose the city with "?city=tokyo".
  const asked = cityId || params.get("city");
  const city = CITIES.find(({ id }) => id === asked);
  if (cityId && !city) return <NotFound />;
  return <Ramadan city={city || CITIES[0]} isNamed={Boolean(city)} />;
};

export default RamadanPage;
