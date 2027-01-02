import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import MapIcon from "@mui/icons-material/MapOutlined";
import NearMeIcon from "@mui/icons-material/NearMeOutlined";
import { CITIES } from "../../data/cities";
import { CITY_OPTIONS } from "../../data/cityOptions";
import { canHaveCompass, loadDeclination, toCircle, turnTo, useCompass } from "../../lib/compass";
import { distanceKm, POSITION_MESSAGES, requestPosition, usePosition } from "../../lib/geo";
import { timeZoneOf } from "../../lib/hours";
import { closestCity } from "../../lib/nearby";
import { PAGES } from "../../lib/pageMeta";
import { dateAt, defaultMethod, formatTime, prayerTimes } from "../../lib/prayer";
import { clockHour, describeBearing, describeTurn, KAABA, qiblaBearing } from "../../lib/qibla";
import { readJson } from "../../lib/storage";
import usePageTitle from "../../lib/usePageTitle";
import Dropdown from "../controls/Dropdown";
import { CountryScene } from "../home/HeroScene";
import { QiblaIcon } from "../icons";
import QiblaMap from "./QiblaMap";
import "../explore/explore.css";
import "../find/find.css";
import "./pray.css";
import { t } from "../../lib/i18n";

// Facing it within this many degrees counts as facing it. A phone's compass
// isn't more exact than that.
const CLOSE_ENOUGH = 5;

const LETTERS = [["N", 0], ["E", 90], ["S", 180], ["W", 270]];

// North is at the top, until a phone's compass turns the whole dial.
const Dial = ({ bearing, heading, isFacing, label }) => {
  // Keeps counting past 360, so the dial never spins the long way round.
  const turned = useRef(0);
  turned.current += turnTo(toCircle(turned.current), toCircle(-(heading ?? 0)));
  return (
    <div className={isFacing ? "dial dial--facing" : "dial"} role="img" aria-label={label}>
      <svg viewBox="-150 -150 300 300" aria-hidden="true">
        <circle className="dial__face" r="146" />
        <g className="dial__turns" style={{ transform: `rotate(${turned.current}deg)` }}>
          {Array.from({ length: 36 }, (_, index) => (
            <path key={index} className="dial__tick" d={index % 9 ? "M0-132v8" : "M0-134v14"} transform={`rotate(${index * 10})`} />
          ))}
          {LETTERS.map(([letter, angle]) => (
            <g key={letter} transform={`rotate(${angle}) translate(0 -100) rotate(${-angle})`}>
              <text className={letter === "N" ? "dial__north" : undefined} y="8" style={{ transform: `rotate(${-turned.current}deg)` }}>
                {letter}
              </text>
            </g>
          ))}
          <g transform={`rotate(${bearing})`}>
            <path className="dial__needle" d="M0-84 13 0a13 13 0 0 1-26 0Z" />
            <g transform={`translate(0 -108) rotate(${-bearing})`}>
              <circle className="dial__goal" r="27" />
              <g style={{ transform: `rotate(${-turned.current}deg)` }}>
                <path fill="#1c2b23" d="M-13-13h26v26h-26Z" />
                <path fill="#f3b61f" d="M-13-7h26v4.5h-26ZM3 3h6v10H3Z" />
              </g>
            </g>
          </g>
        </g>
        <circle className="dial__hub" r="6" />
      </svg>
    </div>
  );
};

const COMPASS_MESSAGES = {
  denied: t("The compass is blocked. Close this page, open it again and choose Allow."),
  missing: t("This device doesn't have a compass. Use the direction below."),
};

const QiblaPage = () => {
  usePageTitle(PAGES["/qibla"].title);
  const [params, setParams] = useSearchParams();
  const position = usePosition();
  const compass = useCompass();
  const [declination, setDeclination] = useState(null);
  const dial = useRef(null);
  const [showMap, setShowMap] = useState(false);
  const [hasCompass] = useState(canHaveCompass);
  const [fallback] = useState(() => {
    const last = readJson("halalworld.country", "jp");
    return CITIES.find(({ country }) => country === last) || CITIES[0];
  });
  const chosen = CITIES.find(({ id }) => id === params.get("city"));

  // The visitor's own position never goes into the address bar.
  const origin = useMemo(() => {
    const city = chosen || (position.status !== "ready" && fallback);
    return city
      ? { ...city.coords, name: city.name, cityId: city.id }
      : { ...position.coords, name: "where you are", isMe: true };
  }, [chosen, fallback, position]);

  const bearing = qiblaBearing(origin);
  const km = Math.round(distanceKm(origin, KAABA) / 10) * 10;

  useEffect(() => {
    let active = true;
    setDeclination(null);
    loadDeclination(origin)
      .then((value) => active && setDeclination(value))
      .catch(() => active && setDeclination(0));
    return () => {
      active = false;
    };
  }, [origin]);

  // At noon the sun is due south, for everyone north of the tropics.
  const nearCity = closestCity(origin);
  const noon = useMemo(() => {
    if (distanceKm(origin, nearCity.coords) > 300) return null;
    const timeZone = timeZoneOf(nearCity);
    return formatTime(prayerTimes(origin, dateAt(timeZone), defaultMethod(nearCity.country)).dhuhr, timeZone);
  }, [origin, nearCity]);

  const isOn = compass.status === "on" && declination !== null;
  const heading = isOn ? toCircle(compass.heading + declination) : null;
  const turn = isOn ? turnTo(heading, bearing) : 0;
  const isFacing = isOn && !compass.isSteep && Math.abs(turn) <= CLOSE_ENOUGH;

  useEffect(() => {
    if (isFacing) navigator.vibrate?.(60);
  }, [isFacing]);

  let advice = "";
  if (isOn) {
    if (compass.isSteep) advice = t("Hold your phone flat");
    else if (isFacing) advice = t("You're facing the Qibla");
    else advice = turn > 0 ? t("Turn right") : t("Turn left");
  }

  const startCompass = () => {
    compass.start();
    dial.current.scrollIntoView({ block: "start" });
  };
  const moveTo = (city) => setParams(city ? { city } : {}, { replace: true, state: { keepScroll: true } });
  const goToMyPlace = () => {
    requestPosition();
    moveTo("");
  };
  const direction = describeBearing(bearing);

  return (
    <>
      <header className="explore-head">
        <div className="wrap">
          <div className="explore-head__top">
            <h1 className="explore-head__title">{t("Qibla")}</h1>
            <p>{t("Which way to face for prayer, from your spot or the city centre.")}</p>
          </div>
          <CountryScene country={nearCity.country} />
          <div className="explore-search explore-search--near">
            <Dropdown
              label={t("City")}
              hideLabel
              options={CITY_OPTIONS}
              value={origin.cityId || ""}
              placeholder={t("Your location")}
              onChange={moveTo}
            />
            <button type="button" className="button button--search" onClick={goToMyPlace}>
              <NearMeIcon aria-hidden="true" />
              {position.status === "asking" ? t("Finding you…") : t("Use my location")}
            </button>
          </div>
        </div>
      </header>

      <div className="wrap explore qibla">
        {!chosen && POSITION_MESSAGES[position.status] && (
          <p className="explore__message" role="alert">
            {`${POSITION_MESSAGES[position.status]} ${t("Or pick a city above.")}`}
          </p>
        )}
        <div className="qibla__main">
          <div ref={dial} className="qibla__dial">
            <Dial
              bearing={bearing}
              heading={heading}
              isFacing={isFacing}
              label={t("Compass. From {name}, Makkah is at {round} degrees from north.", { name: origin.name, round: Math.round(bearing) })}
            />
            {isOn ? (
              <p className="qibla__advice" role="status">{advice}</p>
            ) : (
              <p>{t("North is at the top.")}</p>
            )}
            {isOn && compass.isRough && !compass.isSteep && (
              <p className="qibla__rough">{t("The compass is unsure. Move your phone in a figure of eight.")}</p>
            )}
            {COMPASS_MESSAGES[compass.status] && <p role="alert">{COMPASS_MESSAGES[compass.status]}</p>}
            {hasCompass && compass.status !== "missing" && (
              <button
                type="button"
                className={isOn ? "button" : "button button--primary"}
                onClick={isOn ? compass.stop : startCompass}
              >
                <QiblaIcon />
                {isOn ? t("Stop the compass") : compass.status === "starting" ? t("Starting…") : t("Use my phone's compass")}
              </button>
            )}
          </div>

          <section className="qibla__words" aria-labelledby="qibla-direction">
            <h2 id="qibla-direction">{direction}</h2>
            <p>{t("{round}° from north. Makkah is about {km} km from {name}.", { round: Math.round(bearing), km: km.toLocaleString("en"), name: origin.name })}</p>
            <h3>{t("Without a compass")}</h3>
            <ul>
              <li>{t("Picture a clock on the floor with 12 to the north. Face {clockHour} o'clock.", { clockHour: clockHour(bearing) })}</li>
              <li>{t("Or face north, then {turn}.", { turn: describeTurn(bearing) })}</li>
              {noon && (
                <li>{t("To find north: at {noon} today the sun is due south, so your shadow points north.", { noon })}</li>
              )}
            </ul>
            <button type="button" className="button" aria-expanded={showMap} onClick={() => setShowMap((current) => !current)}>
              <MapIcon aria-hidden="true" />
              {showMap ? t("Hide the street map") : t("Show it on a street map")}
            </button>
            <h3>{t("Good to know")}</h3>
            <ul>
              <li>{t("In a mosque or prayer room, follow the direction marked there.")}</li>
              <li>{t("Metal, magnets and some phone cases pull a compass off. Step away from them and try again.")}</li>
              {!hasCompass && <li>{t("Open this page on your phone to use its compass.")}</li>}
            </ul>
          </section>
        </div>

        {showMap && (
          <section className="qibla__map" aria-labelledby="qibla-map">
            <h2 id="qibla-map">{t("Line it up with your street")}</h2>
            <p>
              {origin.isMe
                ? t("The green line runs from you towards Makkah. Compare it with the street or building beside you.")
                : t("The green line starts in the centre of {name}. Use your location to see your own street.", { name: origin.name })}
            </p>
            <QiblaMap origin={origin} bearing={bearing} />
          </section>
        )}
      </div>
    </>
  );
};

export default QiblaPage;
