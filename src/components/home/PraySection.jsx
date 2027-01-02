import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { CITY_OPTIONS } from "../../data/cityOptions";
import { describeDistance, nearest } from "../../lib/geo";
import { describeWait } from "../../lib/localDay";
import { isMosque, placePath } from "../../lib/places";
import { usePlaces } from "../../lib/usePlaces";
import Dropdown from "../controls/Dropdown";
import { AirportIcon, MosqueIcon, QiblaIcon, RamadanIcon } from "../icons";
import { t } from "../../lib/i18n";

const PraySection = ({ city, onCity, day, ready }) => {
  const { places } = usePlaces("mosques", city.country, { skip: !ready });
  const mosques = useMemo(
    () => nearest(places.filter(isMosque), city.coords, { limit: 3, maxKm: 15 }),
    [places, city]
  );
  const { prayers, next } = day;

  return (
    <section className="pray" aria-labelledby="pray-title">
      <div className="wrap">
        <div className="pray__head">
          <h2 id="pray-title">{t("Pray in {name}", { name: city.name })}</h2>
          <Dropdown
            label={t("City")}
            hideLabel
            options={CITY_OPTIONS}
            value={city.id}
            onChange={onCity}
          />
        </div>

        <ol className="pray__times">
          {prayers.map(({ name, time, isPast }) => {
            const isNext = !next.isTomorrow && name === next.name;
            return (
              <li key={name} className={isNext ? "is-next" : isPast ? "is-past" : undefined}>
                <span>{name}</span>
                <strong>{time}</strong>
                {isNext && <em>{t("In {wait}", { wait: describeWait(next.minutes) })}</em>}
              </li>
            );
          })}
        </ol>

        <div className="pray__more">
          {mosques.length > 0 && (
            <div>
              <h3>{t("Closest to the city centre")}</h3>
              <ul>
                {mosques.map(({ place, km }) => (
                  <li key={place.id}>
                    <Link to={placePath(place)}>{place.name}</Link>
                    <span>{describeDistance(km, place.isApproximate)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="pray__links">
            <Link className="button button--primary" to={`/mosques/${city.country}`}>
              <MosqueIcon />
              {t("Find a place to pray")}
            </Link>
            <Link className="button" to={`/qibla?city=${city.id}`}>
              <QiblaIcon />
              {t("Qibla")}
            </Link>
            <Link className="button" to={`/trip/ramadan?city=${city.id}`}>
              <RamadanIcon />
              {t("Ramadan times")}
            </Link>
            <Link className="button" to="/trip/airports">
              <AirportIcon />
              {t("Airport prayer rooms")}
            </Link>
          </div>
        </div>
        <p className="pray__note">
          {next.isTomorrow && t("The next prayer is Fajr tomorrow, in {wait}.", { wait: describeWait(next.minutes) }) + " "}
          {t("Today's times, calculated for the city centre. Mosques can differ by a few minutes.")}
        </p>
      </div>
    </section>
  );
};

export default PraySection;
