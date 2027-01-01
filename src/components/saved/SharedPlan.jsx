import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import RefreshIcon from "@mui/icons-material/Refresh";
import { dateOfDay, listsFor } from "../../lib/tripPlan";
import { usePlaces } from "../../lib/usePlaces";
import LoadingRows from "../explore/LoadingRows";
import { PlanIcon } from "../icons";
import PlanDay from "./PlanDay";
import SavedHead from "./SavedHead";

// The link only holds ids, so their names come from our own lists.
const List = ({ type, country, onChange }) => {
  const { places, loading, error, refetch } = usePlaces(type, country);
  useEffect(() => {
    onChange(`${type} ${country}`, { places, loading, error, refetch });
  }, [type, country, places, loading, error, refetch, onChange]);
  return null;
};

const SharedPlan = ({ shared, onSave }) => {
  const wanted = listsFor(shared);
  const [lists, setLists] = useState({});
  const onChange = useCallback((key, list) => setLists((current) => ({ ...current, [key]: list })), []);

  const loaded = wanted.map(([type, country]) => lists[`${type} ${country}`]);
  const isLoading = loaded.some((list) => !list || list.loading);
  const failed = loaded.filter((list) => list?.error);
  const places = new Map(loaded.flatMap((list) => list?.places || []).map((place) => [place.id, place]));
  const days = shared.days.map((day) => day.map(({ id }) => places.get(id)).filter(Boolean));
  const missing = shared.days.flat().length - days.flat().length;
  const isReady = !isLoading && failed.length === 0;

  const save = () =>
    onSave({
      name: shared.name,
      start: shared.start,
      days: days.map((day) => day.map(({ id }) => id)),
      places: Object.fromEntries(days.flat().map((place) => [place.id, place])),
    });

  return (
    <>
      {wanted.map(([type, country]) => <List key={`${type} ${country}`} type={type} country={country} onChange={onChange} />)}
      <SavedHead title="A trip plan shared with you">
        <p>{shared.name ? `“${shared.name}”. ` : ""}Save it to change it. Nothing is kept on this device until you do.</p>
        <div className="saved-start">
          <button type="button" className="button button--primary" disabled={!isReady || days.flat().length === 0} onClick={save}>
            <PlanIcon />
            Save as my plan
          </button>
          <Link className="button" to="/saved/trip-plan">Go to my own plan</Link>
        </div>
      </SavedHead>
      <div className="wrap saved">
        {isLoading && <LoadingRows count={3} label="Loading the plan" />}
        {!isLoading && failed.length > 0 && (
          <div className="plan-notice" role="alert">
            <p>This plan didn't load. Check your internet connection, then try again.</p>
            <button type="button" className="button button--primary" onClick={() => failed.forEach(({ refetch }) => refetch())}>
              <RefreshIcon aria-hidden="true" />
              Try again
            </button>
          </div>
        )}
        {isReady && (
          <>
            {missing > 0 && (
              <p className="plan-notice">
                {missing === 1 ? "One place in this plan is" : `${missing} places in this plan are`} no longer listed here.
              </p>
            )}
            <ol className="plan">
              {days.map((day, index) => (
                <PlanDay key={index} index={index} date={dateOfDay(shared, index)} places={day} />
              ))}
            </ol>
          </>
        )}
      </div>
    </>
  );
};

export default SharedPlan;
