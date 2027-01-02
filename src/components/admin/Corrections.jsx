import React, { useState } from "react";
import { Link } from "react-router-dom";
import { undoChange } from "../../lib/adminSession";
import { COUNTRIES } from "../../lib/countries";
import { keepChange, useUpdates } from "../../lib/useUpdates";
import { describeTrouble, editPath } from "./trouble";

const FIELD_NAMES = {
  name: "name", localName: "local name", area: "area", address: "address", localAddress: "local address", station: "station",
  description: "description", phone: "phone", website: "website", certified: "halal certified", pork: "pork", alcohol: "alcohol",
  prayerRoom: "prayer room", muslimMenu: "Muslim menu", hours: "opening hours", coords: "map position",
};
const STATUS = { closed: "Closed", hidden: "Taken off the site", open: "Open again" };

const describe = (id, { set = {}, status, checkedOn, photos = [] }) =>
  [
    id.startsWith("add-") ? "Added by you" : Object.keys(set).length > 0 && `Changed: ${Object.keys(set).map((key) => FIELD_NAMES[key]).join(", ")}`,
    STATUS[status],
    checkedOn && `Checked on ${checkedOn}`,
    photos.length > 0 && `${photos.length} ${photos.length === 1 ? "photo" : "photos"}`,
  ]
    .filter(Boolean)
    .join(". ");

const Correction = ({ id, change }) => {
  const [step, setStep] = useState("");
  const [problem, setProblem] = useState("");
  const isAdded = id.startsWith("add-");
  // Photos stay after an undo. They are deleted one by one under Edit.
  const canUndo = Boolean(change.set || change.status || change.checkedOn);
  const undo = async () => {
    setStep("busy");
    try {
      keepChange(id, await undoChange(id));
      setStep("");
    } catch (error) {
      setStep("");
      setProblem(describeTrouble(error.message));
    }
  };
  return (
    <li className="admin-card">
      <div>
        <h3>{change.set?.name || change.name || id}</h3>
        <p className="admin-card__said">{describe(id, change)}</p>
        <p>{change.type === "restaurants" ? "Restaurant" : "Mosque or prayer room"} in {COUNTRIES[change.country].name}</p>
      </div>
      <div className="admin-card__actions">
        {step ? (
          <>
            <button type="button" className="button button--primary" disabled={step === "busy"} onClick={undo}>
              {isAdded ? "Yes, remove this place" : "Yes, go back to how it was"}
            </button>
            <button type="button" className="button" disabled={step === "busy"} onClick={() => setStep("")}>Cancel</button>
          </>
        ) : (
          <>
            {change.status !== "hidden" && change.status !== "closed" && <Link className="button" to={editPath({ ...change, id })}>Edit</Link>}
            {canUndo && (
              <button type="button" className="button" onClick={() => setStep("sure")}>{isAdded ? "Remove place" : "Undo changes"}</button>
            )}
          </>
        )}
      </div>
      <p className="admin-card__problem" role="status">{problem}</p>
    </li>
  );
};

const Corrections = () => {
  const { changes } = useUpdates();
  const rows = Object.entries(changes).reverse();
  if (rows.length === 0) {
    return (
      <div className="notice">
        <h2>No corrections yet</h2>
        <p>Everything you change or add under Listings is kept here, so you can undo it.</p>
      </div>
    );
  }
  return (
    <section className="admin__part">
      <h2>What you changed</h2>
      <p>Visitors see these within about five minutes. Search engines see them after the site is published again.</p>
      <ul className="admin-cards">
        {rows.map(([id, change]) => <Correction key={id} id={id} change={change} />)}
      </ul>
    </section>
  );
};

export default Corrections;
