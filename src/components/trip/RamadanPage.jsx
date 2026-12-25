import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import NearMeIcon from "@mui/icons-material/NearMeOutlined";
import { CITIES } from "../../data/cities";
import { distanceKm, nearest, POSITION_MESSAGES, requestPosition, usePosition } from "../../lib/geo";
import { isOpenAt, localClock, timeZoneOf } from "../../lib/hours";
import { followsRules, useRules } from "../../lib/preferences";
import { halalScore, isSuggestable } from "../../lib/places";
import { dateAt, defaultMethod, formatDate, formatTime, METHODS, prayerTimes, ramadanDates } from "../../lib/prayer";
import usePageTitle from "../../lib/usePageTitle";
import { usePlaces } from "../../lib/usePlaces";
import { PlaceLine } from "./PlaceLine";
import "../explore/explore.css";
import "./trip.css";

const describeWait = (milliseconds) => {
  const minutes = Math.max(0, Math.ceil(milliseconds / 60000));
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} h ${minutes % 60} min` : `${minutes} min`;
};

const RamadanPage = () => {
  usePageTitle("Ramadan times");
  const [params, setParams] = useSearchParams();
  const city = CITIES.find(({ id }) => id === params.get("city")) || CITIES[0];
  const method = METHODS[params.get("method")] ? params.get("method") : defaultMethod(city.country);
  const position = usePosition();
  const rules = useRules();
  const [now, setNow] = useState(() => new Date());
  const [wantsPosition, setWantsPosition] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const update = (changes) => setParams({ city: city.id, method, ...changes }, { replace: true });

  // Choose the closest city once the visitor shares where they are.
  useEffect(() => {
    if (!wantsPosition || position.status !== "ready") return;
    const [closest] = [...CITIES].sort(
      (a, b) => distanceKm(position.coords, a.coords) - distanceKm(position.coords, b.coords)
    );
    setWantsPosition(false);
    setParams({ city: closest.id }, { replace: true });
  }, [wantsPosition, position, setParams]);

  const timeZone = timeZoneOf(city);
  const today = dateAt(timeZone, 0, now);
  const { year, days } = ramadanDates(today);
  const isRamadan = days.some((day) => day.getTime() === today.getTime());
  const daysLeft = Math.round((days[0] - today) / 86400000);

  const shownDay = isRamadan ? today : days[0];
  const times = prayerTimes(city.coords, shownDay, method);
  const todayTimes = prayerTimes(city.coords, today, method);
  const tomorrow = prayerTimes(city.coords, dateAt(timeZone, 1, now), method);
  const countdown =
    now < todayTimes.fajr
      ? ["Suhoor ends in", todayTimes.fajr]
      : now < todayTimes.maghrib
      ? ["Iftar in", todayTimes.maghrib]
      : ["Suhoor ends in", tomorrow.fajr];

  const { places, loading } = usePlaces("restaurants", city.country);
  const suitable = nearest(
    places.filter((place) => isSuggestable(place) && followsRules(place, rules)),
    city.coords,
    { limit: 400, maxKm: 12 }
  ).sort((a, b) => halalScore(b.place) - halalScore(a.place) || a.km - b.km);
  const clockAt = (date) => localClock(timeZone, date);
  const openAt = (date) =>
    suitable.filter(({ place }) => {
      const { day, minutes } = clockAt(date);
      return place.hours && isOpenAt(place.hours, day, minutes);
    });
  const iftar = openAt(new Date(times.maghrib.getTime() + 15 * 60000));
  const suhoor = openAt(new Date(times.fajr.getTime() - 60 * 60000));
  const unknown = suitable.filter(({ place }) => !place.hours);

  const list = (items) => (
    <ul className="place-lines">
      {items.slice(0, 6).map(({ place }) => <PlaceLine key={place.id} place={place} />)}
    </ul>
  );

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Ramadan in {city.name}</h1>
        <p>
          {isRamadan
            ? `Ramadan ${year}, day ${days.findIndex((day) => day.getTime() === today.getTime()) + 1}.`
            : `Ramadan ${year} should start around ${formatDate(days[0])}, in ${daysLeft} days.`}{" "}
          Dates can move by a day with the moon sighting.
        </p>
      </header>

      <div className="ramadan-controls">
        <label>
          City
          <select className="field" value={city.id} onChange={(event) => setParams({ city: event.target.value }, { replace: true })}>
            {CITIES.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>
          Calculation method
          <select className="field" value={method} onChange={(event) => update({ method: event.target.value })}>
            {Object.entries(METHODS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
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
      {POSITION_MESSAGES[position.status] && <p className="explore__message" role="alert">{POSITION_MESSAGES[position.status]}</p>}

      <section className="fast-day" aria-label={isRamadan ? "Today" : "First day"}>
        <div>
          <h2>Suhoor ends</h2>
          <p>{formatTime(times.fajr, timeZone)}</p>
        </div>
        <div>
          <h2>Iftar</h2>
          <p>{formatTime(times.maghrib, timeZone)}</p>
        </div>
        <p className="fast-day__note">
          {isRamadan ? `${countdown[0]} ${describeWait(countdown[1] - now)}` : `Times for the first day, ${formatDate(shownDay)}`}
        </p>
      </section>
      <p className="trip-note">
        Calculated for the city centre. Mosques often add a few minutes, so follow your local
        mosque's timetable where you can.
      </p>

      <div className="ramadan-grid">
        <section>
          <h2>All 30 days</h2>
          <div className="timetable" tabIndex={0} role="region" aria-label="Ramadan timetable">
            <table>
              <thead>
                <tr>
                  <th scope="col">Day</th>
                  <th scope="col">Date</th>
                  <th scope="col">Suhoor ends</th>
                  <th scope="col">Iftar</th>
                </tr>
              </thead>
              <tbody>
                {days.map((day, index) => {
                  const row = prayerTimes(city.coords, day, method);
                  return (
                    <tr key={day.toISOString()} aria-current={day.getTime() === today.getTime() ? "date" : undefined}>
                      <td>{index + 1}</td>
                      <td>{formatDate(day)}</td>
                      <td>{formatTime(row.fajr, timeZone)}</td>
                      <td>{formatTime(row.maghrib, timeZone)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2>Where to eat</h2>
          {loading ? (
            <p role="status">Loading restaurants…</p>
          ) : suitable.length === 0 ? (
            <p>No matching restaurants listed within 12 km.</p>
          ) : (
            <>
              {iftar.length > 0 && (
                <>
                  <h3>Usually open at iftar</h3>
                  {list(iftar)}
                </>
              )}
              {suhoor.length > 0 && (
                <>
                  <h3>Usually open before suhoor ends</h3>
                  {list(suhoor)}
                </>
              )}
              {unknown.length > 0 && (
                <>
                  <h3>{iftar.length > 0 ? "More nearby, call for hours" : "Nearby, call for hours"}</h3>
                  {list(unknown)}
                </>
              )}
              <p className="trip-note">Many restaurants change their hours in Ramadan.</p>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default RamadanPage;
