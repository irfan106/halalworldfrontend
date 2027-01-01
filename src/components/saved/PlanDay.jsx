import React from "react";
import { Link } from "react-router-dom";
import EarlierIcon from "@mui/icons-material/ArrowUpward";
import LaterIcon from "@mui/icons-material/ArrowDownward";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import DirectionsIcon from "@mui/icons-material/DirectionsOutlined";
import { DAY_NAMES, describeDay, timeZoneOf } from "../../lib/hours";
import { PRAYERS } from "../../lib/localDay";
import { directionsUrl, placePath } from "../../lib/places";
import { defaultMethod, formatDate, formatTime, prayerTimes } from "../../lib/prayer";
import { describeKind } from "../explore/PlaceCard";
import { kindOf } from "../find/kinds";

// Opening hours for that day of the week, or a reminder to look them up.
const describeHours = ({ hours }, date) => {
  if (!hours) return ["Opening hours not listed", ""];
  if (!date) return ["", ""];
  const day = DAY_NAMES[date.getDay()];
  return hours[date.getDay()].length === 0 ? [`Closed on ${day}s`, "is-closed"] : [`${day}: ${describeDay(hours[date.getDay()])}`, ""];
};

const PlanPlace = ({ place, date, controls }) => {
  const { Icon } = kindOf(place.type);
  const [hours, tone] = place.type === "restaurants" ? describeHours(place, date) : ["", ""];
  return (
    <li className="plan-place">
      <span className={`find-icon find-icon--${place.type}`}>
        <Icon />
      </span>
      <div className="plan-place__text">
        <h3>
          <Link to={placePath(place)}>{place.name}</Link>
        </h3>
        <p>{describeKind(place)}</p>
        {hours && <p className={tone || undefined}>{hours}</p>}
      </div>
      <div className="plan-place__actions">
        {controls && (
          <>
            <button type="button" className="text-button" disabled={!controls.canGoEarlier} aria-label={`Move ${place.name} earlier`} onClick={() => controls.onMove(-1)}>
              <EarlierIcon aria-hidden="true" />
              Earlier
            </button>
            <button type="button" className="text-button" disabled={!controls.canGoLater} aria-label={`Move ${place.name} later`} onClick={() => controls.onMove(1)}>
              <LaterIcon aria-hidden="true" />
              Later
            </button>
            <button type="button" className="text-button" aria-label={`Remove ${place.name}`} onClick={controls.onRemove}>
              <DeleteIcon aria-hidden="true" />
              Remove
            </button>
          </>
        )}
        <a className="icon-link" href={directionsUrl(place)} target="_blank" rel="noopener noreferrer" aria-label={`Directions to ${place.name}`}>
          <DirectionsIcon aria-hidden="true" />
          Directions
        </a>
      </div>
    </li>
  );
};

// The five prayers on that date, where the day's first place is.
const DayPrayers = ({ place, date }) => {
  const timeZone = timeZoneOf(place);
  const times = prayerTimes(place.coords, date, defaultMethod(place.country));
  return (
    <dl className="plan-prayers" aria-label="Prayer times that day">
      {PRAYERS.map(([key, name]) => (
        <div key={key}>
          <dt>{name}</dt>
          <dd>{formatTime(times[key], timeZone)}</dd>
        </div>
      ))}
    </dl>
  );
};

// `controlsFor` is left out when someone else's plan is only being read.
const PlanDay = ({ index, date, places, controlsFor, onRemoveDay, children }) => {
  const located = places.find(({ coords }) => coords);
  return (
    <li className="plan-day">
      <div className="plan-day__head">
        <h2>
          Day {index + 1}
          {date && <span>{formatDate(date)}</span>}
        </h2>
        {onRemoveDay && (
          <button type="button" className="text-button" onClick={onRemoveDay} aria-label={`Remove day ${index + 1}`}>
            <DeleteIcon aria-hidden="true" />
            Remove
          </button>
        )}
      </div>
      {date && located && <DayPrayers place={located} date={date} />}
      {places.length > 0 ? (
        <ol className="plan-places">
          {places.map((place) => (
            <PlanPlace key={place.id} place={place} date={date} controls={controlsFor?.(place)} />
          ))}
        </ol>
      ) : (
        <p className="plan-day__empty">Nothing planned yet.</p>
      )}
      {children}
    </li>
  );
};

export default PlanDay;
