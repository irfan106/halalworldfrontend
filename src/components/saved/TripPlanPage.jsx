import React, { useEffect, useId, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import { COUNTRIES } from "../../lib/countries";
import { dayOptions, fromDayId, toDayId } from "../../lib/dayOptions";
import { PAGES } from "../../lib/pageMeta";
import { formatDate } from "../../lib/prayer";
import { useSavedPlaces } from "../../lib/savedPlaces";
import {
  addDay,
  addToDay,
  countPlaces,
  dateOfDay,
  fromShareText,
  getPlan,
  isEmptyPlan,
  MAX_DAYS,
  movePlace,
  removeDay,
  removeFromDay,
  renamePlan,
  setPlan,
  setStart,
  sharePath,
  usePlan,
} from "../../lib/tripPlan";
import usePageTitle from "../../lib/usePageTitle";
import { useWithExtras } from "../../lib/usePlaces";
import Dropdown from "../controls/Dropdown";
import ShareButton from "../controls/ShareButton";
import { MosqueIcon, RestaurantIcon } from "../icons";
import PlanDay from "./PlanDay";
import SavedHead from "./SavedHead";
import SharedPlan from "./SharedPlan";
import UndoBar from "./UndoBar";
import "../find/find.css";
import "./trip-plan.css";

const GROUP_NAMES = { restaurants: "Eat in", mosques: "Pray in" };

const savedOptions = (saved, day) =>
  saved
    .filter(({ id }) => !day.includes(id))
    .map(({ id, type, country, name, area }) => ({
      value: id,
      label: name,
      note: area,
      group: `${GROUP_NAMES[type]} ${COUNTRIES[country].name}`,
    }))
    .sort((a, b) => a.group.localeCompare(b.group));

const StartDay = ({ start }) => {
  const options = useMemo(() => {
    const days = dayOptions(new Date());
    const chosen = start && !days.some(({ value }) => value === start) ? fromDayId(start) : null;
    return [
      { value: "", label: "Not decided yet" },
      // A trip that has already begun.
      ...(chosen ? [{ value: toDayId(chosen), label: formatDate(chosen) }] : []),
      ...days,
    ];
  }, [start]);
  return <Dropdown label="First day" options={options} value={start} onChange={setStart} />;
};

const MyPlan = ({ onRemoved }) => {
  const nameId = useId();
  const plan = usePlan();
  const saved = useWithExtras(useSavedPlaces());
  const planned = useWithExtras(useMemo(() => Object.values(plan.places), [plan.places]));
  const byId = new Map(planned.map((place) => [place.id, place]));
  const { name, start, days } = plan;
  const total = countPlaces(plan);

  // Keep the plan as it was, for "Put it back".
  const withUndo = (what, change) => {
    const before = getPlan();
    change();
    onRemoved({ what, before });
  };

  return (
    <>
      <SavedHead title="My trip plan">
        <p>
          Put your saved places into days, then send the plan to the people you travel with. Kept on this device, no
          account needed.
        </p>
        {saved.length === 0 && (
          <div className="saved-start">
            <Link className="button button--primary" to="/restaurants">
              <RestaurantIcon />
              Save a restaurant
            </Link>
            <Link className="button" to="/mosques">
              <MosqueIcon />
              Save a mosque
            </Link>
          </div>
        )}
      </SavedHead>
      <div className="wrap saved">
        <div className="plan-form">
          <div className="plan-form__name">
            <label htmlFor={nameId}>Name of the trip</label>
            <input
              id={nameId}
              className="field"
              type="text"
              maxLength={60}
              autoComplete="off"
              placeholder="Japan with the family"
              value={name}
              onChange={(event) => renamePlan(event.target.value)}
            />
          </div>
          <StartDay start={start} />
        </div>
        <ol className="plan">
          {days.map((day, index) => {
            const options = savedOptions(saved, day);
            return (
              <PlanDay
                key={index}
                index={index}
                date={dateOfDay(plan, index)}
                places={day.map((id) => byId.get(id)).filter(Boolean)}
                onRemoveDay={days.length > 1 ? () => withUndo(`day ${index + 1}`, () => removeDay(index)) : undefined}
                controlsFor={(place) => ({
                  canGoEarlier: index > 0 || day[0] !== place.id,
                  canGoLater: index < days.length - 1 || day[day.length - 1] !== place.id,
                  onMove: (step) => movePlace(index, place.id, step),
                  onRemove: () => withUndo(place.name, () => removeFromDay(index, place.id)),
                })}
              >
                {options.length > 0 ? (
                  <Dropdown
                    label={`Add a saved place to day ${index + 1}`}
                    hideLabel
                    placeholder="Add a saved place"
                    options={options}
                    value=""
                    onChange={(id) => addToDay(index, saved.find((place) => place.id === id))}
                  />
                ) : (
                  <p className="plan-day__more">
                    {saved.length === 0 ? "Places you save show up here to add." : "All your saved places are on this day."}
                  </p>
                )}
              </PlanDay>
            );
          })}
        </ol>
        <div className="plan-end">
          {days.length < MAX_DAYS && (
            <button type="button" className="button" onClick={addDay}>
              <AddIcon aria-hidden="true" />
              Add a day
            </button>
          )}
          {total > 0 && <ShareButton title={name || "My trip plan"} path={sharePath(plan)} label="Share this plan" isPrimary />}
        </div>
        {total > 0 && (
          <p className="plan-note">
            The link holds the name, dates and places, so anyone who has it can read them. If you change the plan later,
            share it again. Prayer times are for each day's first place, and local mosques can differ by a few minutes.
          </p>
        )}
      </div>
    </>
  );
};

const TripPlanPage = () => {
  usePageTitle(PAGES["/saved/trip-plan"].title);
  const { hash } = useLocation();
  const navigate = useNavigate();
  const shared = useMemo(() => fromShareText(hash), [hash]);
  const [undo, setUndo] = useState(null);

  // Another tab or a change of page: the old plan is no longer the last step.
  useEffect(() => {
    if (shared) setUndo(null);
  }, [shared]);

  const saveShared = (plan) => {
    const before = getPlan();
    setPlan(plan);
    navigate("/saved/trip-plan", { replace: true });
    setUndo(isEmptyPlan(before) ? null : { verb: "Replaced", what: before.name || "your old plan", before });
  };

  return (
    <>
      {shared ? <SharedPlan key={hash} shared={shared} onSave={saveShared} /> : <MyPlan onRemoved={setUndo} />}
      {undo && (
        <UndoBar
          verb={undo.verb}
          what={undo.what}
          onUndo={() => {
            setPlan(undo.before);
            setUndo(null);
          }}
          onDismiss={() => setUndo(null)}
        />
      )}
    </>
  );
};

export default TripPlanPage;
