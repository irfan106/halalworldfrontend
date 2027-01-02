import React, { useState } from "react";
import BackIcon from "@mui/icons-material/ArrowBack";
import { answerPhoto, saveChange } from "../../lib/adminSession";
import { DAY_NAMES } from "../../lib/hours";
import { readDay, writeDay } from "../../lib/hoursText";
import { PHOTO_KINDS, photoUrl } from "../../lib/listingReports";
import { FACTS } from "../../lib/places";
import { keepChange, useUpdates } from "../../lib/useUpdates";
import Dropdown from "../controls/Dropdown";
import { describeTrouble, today } from "./trouble";

const TEXTS = [
  ["name", "Name"],
  ["localName", "Name in the local language"],
  ["address", "Address"],
  ["localAddress", "Address in the local language"],
  ["station", "How to get there"],
  ["phone", "Phone"],
  ["website", "Website"],
];
const VALUES = [["yes", "Yes"], ["no", "No"], ["unknown", "Not stated"]];
const STATUSES = [["", "Open"], ["closed", "Closed for good"], ["hidden", "Take off the site"]];
const WEEK = [1, 2, 3, 4, 5, 6, 0];

const Choices = ({ legend, options, value, onChange }) => (
  <fieldset className="admin-choices">
    <legend>{legend}</legend>
    <div className="pills">
      {options.map(([key, label]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>{label}</button>
      ))}
    </div>
  </fieldset>
);

const toFields = (place) => ({
  ...Object.fromEntries([...TEXTS.map(([key]) => key), "area", "description"].map((key) => [key, place[key] || ""])),
  ...place.facts,
  hours: place.hours ? place.hours.map(writeDay) : null,
  coords: place.coords ? `${place.coords.lat}, ${place.coords.lng}` : "",
});

// "35.68, 139.76", as Google Maps copies it. Null when it can't be read.
const readCoords = (text) => {
  const parts = text.split(",").map((part) => Number(part.trim() || NaN));
  return parts.length === 2 && parts.every(Number.isFinite) ? parts : null;
};

// Only what was changed is saved, so the rest keeps following the listing.
const findChanges = (fields, first) => {
  const set = {};
  for (const [key, value] of Object.entries(fields)) {
    if (JSON.stringify(value) === JSON.stringify(first[key])) continue;
    if (key === "hours") {
      const hours = value.map(readDay);
      if (hours.includes(null)) throw new Error("hours");
      set.hours = hours;
    } else if (key === "coords") {
      if (!value.trim()) continue;
      const coords = readCoords(value);
      if (!coords) throw new Error("coords");
      set.coords = coords;
    } else if (value === "mixed") continue;
    else set[key] = value;
  }
  return set;
};

const Photos = ({ photos }) => {
  const [problem, setProblem] = useState("");
  const remove = async (id, placeId) => {
    try {
      keepChange(placeId, await answerPhoto(id, "delete"));
    } catch (error) {
      setProblem(describeTrouble(error.message));
    }
  };
  return (
    <section>
      <h3>Visitor photos on this page</h3>
      <ul className="admin-photos">
        {photos.map(({ id, kind, placeId }) => (
          <li key={id}>
            <img src={photoUrl(id)} alt={PHOTO_KINDS.find(([key]) => key === kind)?.[1]} />
            <button type="button" className="text-button" onClick={() => remove(id, placeId)}>Delete photo</button>
          </li>
        ))}
      </ul>
      <p role="status">{problem}</p>
    </section>
  );
};

const ListingForm = ({ place, areas, onClose }) => {
  const { changes } = useUpdates();
  const before = changes[place.id] || {};
  const [first] = useState(() => toFields(place));
  const [fields, setFields] = useState(first);
  const [status, setStatus] = useState("");
  const [isChecked, setIsChecked] = useState(true);
  const [save, setSave] = useState({ isBusy: false, problem: "" });
  const change = (key, value) => setFields((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setSave({ isBusy: true, problem: "" });
    try {
      const set = { ...before.set, ...findChanges(fields, first) };
      const saved = await saveChange(
        { ...place, name: fields.name },
        { set, status: status || (before.status === "open" ? "open" : undefined), checkedOn: isChecked ? today() : before.checkedOn }
      );
      keepChange(place.id, saved);
      onClose(`Saved ${fields.name}. Visitors see it within about five minutes.`);
    } catch (error) {
      setSave({ isBusy: false, problem: describeTrouble(error.message) });
    }
  };

  return (
    <form className="admin__part admin-form" onSubmit={submit}>
      <button type="button" className="text-button" onClick={() => onClose("")}>
        <BackIcon aria-hidden="true" />
        Back to the list
      </button>
      <h2>{place.isNew ? "Add a new place" : place.name}</h2>

      <div className="admin-form__fields">
        {TEXTS.map(([key, label]) => (
          <div key={key}>
            <label htmlFor={`admin-${key}`}>{label}</label>
            <input id={`admin-${key}`} className="field" value={fields[key]} required={key === "name"} onChange={(event) => change(key, event.target.value)} />
          </div>
        ))}
        <Dropdown label="Prefecture, province or city" options={areas.map((area) => ({ value: area, label: area }))} value={fields.area} onChange={(value) => change("area", value)} />
        <div>
          <label htmlFor="admin-coords">Map position</label>
          <input id="admin-coords" className="field" value={fields.coords} placeholder="35.6812, 139.7671" onChange={(event) => change("coords", event.target.value)} />
        </div>
      </div>
      <p className="admin-form__hint">For the map position, right-click the spot in Google Maps and click the numbers to copy them.</p>

      {place.type === "restaurants" && (
        <div className="admin-form__facts">
          {FACTS.map(({ key, label }) => (
            <Choices key={key} legend={label} options={VALUES} value={fields[key]} onChange={(value) => change(key, value)} />
          ))}
        </div>
      )}

      <div>
        <label htmlFor="admin-description">Description</label>
        <textarea id="admin-description" className="field" value={fields.description} onChange={(event) => change("description", event.target.value)} />
      </div>

      <section>
        <h3>Opening hours</h3>
        {fields.hours ? (
          <>
            <p className="admin-form__hint">Write 11:00-14:30, 17:00-22:00, or closed, or 24 hours.</p>
            <div className="admin-form__hours">
              {WEEK.map((day) => (
                <div key={day}>
                  <label htmlFor={`admin-day-${day}`}>{DAY_NAMES[day]}</label>
                  <input
                    id={`admin-day-${day}`}
                    className="field"
                    value={fields.hours[day]}
                    aria-invalid={readDay(fields.hours[day]) === null}
                    onChange={(event) => change("hours", fields.hours.map((text, index) => (index === day ? event.target.value : text)))}
                  />
                </div>
              ))}
            </div>
          </>
        ) : (
          <button type="button" className="button" onClick={() => change("hours", Array(7).fill("11:00-22:00"))}>Add opening hours</button>
        )}
      </section>

      {before.photos && <Photos photos={before.photos.map((photo) => ({ ...photo, placeId: place.id }))} />}
      {!place.isNew && <Choices legend="Is it open?" options={STATUSES} value={status} onChange={setStatus} />}

      <label className="admin-form__check">
        <input type="checkbox" checked={isChecked} onChange={(event) => setIsChecked(event.target.checked)} />
        I checked these details today. The page will say so.
      </label>

      <p className="admin-card__problem" role="alert">{save.problem}</p>
      <div className="admin-card__actions">
        <button type="submit" className="button button--primary" disabled={save.isBusy}>{save.isBusy ? "Saving…" : "Save"}</button>
        <button type="button" className="button" onClick={() => onClose("")}>Cancel</button>
      </div>
    </form>
  );
};

export default ListingForm;
