import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { answerPhoto, finishReport, getPhoto, saveChange } from "../../lib/adminSession";
import { COUNTRIES } from "../../lib/countries";
import { PHOTO_KINDS } from "../../lib/listingReports";
import { placePath } from "../../lib/places";
import { keepChange, useUpdates } from "../../lib/useUpdates";
import { describeTrouble, editPath, today } from "./trouble";

const SAID = { closed: "It has closed", moved: "It has moved", "not-halal": "No longer halal" };

const Where = ({ place }) => (
  <p>
    {place.type === "restaurants" ? "Restaurant" : "Mosque or prayer room"} in {COUNTRIES[place.country].name}.{" "}
    <Link to={placePath(place)} target="_blank">Open its page</Link>
  </p>
);

// Runs one action at a time and says when it failed.
const useAction = () => {
  const [state, setState] = useState({ isBusy: false, problem: "" });
  const run = async (action) => {
    setState({ isBusy: true, problem: "" });
    try {
      await action();
    } catch (error) {
      setState({ isBusy: false, problem: describeTrouble(error.message) });
    }
  };
  return { ...state, run };
};

const Report = ({ report, onDone }) => {
  const { changes } = useUpdates();
  const { isBusy, problem, run } = useAction();
  const before = changes[report.id] || {};

  const finish = (change) =>
    run(async () => {
      if (change) keepChange(report.id, await saveChange(report, { set: before.set, status: before.status, checkedOn: before.checkedOn, ...change }));
      await finishReport(report.key);
      onDone();
    });

  return (
    <li className="admin-card">
      <div>
        <h3>{report.name}</h3>
        <p className="admin-card__said">
          {SAID[report.answer]}
          {`. ${report.count === 1 ? "One visitor said so" : `${report.count} taps`}, last on ${report.last}.`}
        </p>
        <Where place={report} />
      </div>
      <div className="admin-card__actions">
        {report.answer === "closed" ? (
          <button type="button" className="button button--primary" disabled={isBusy} onClick={() => finish({ status: "closed", checkedOn: today() })}>
            Mark as closed
          </button>
        ) : (
          <Link className="button button--primary" to={editPath(report)}>Edit listing</Link>
        )}
        <button type="button" className="button" disabled={isBusy} onClick={() => finish({ checkedOn: today() })}>
          I checked, it's fine
        </button>
        <button type="button" className="button" disabled={isBusy} onClick={() => finish()}>Remove report</button>
      </div>
      <p className="admin-card__problem" role="status">{problem}</p>
    </li>
  );
};

const WaitingPhoto = ({ photo, onDone }) => {
  const [address, setAddress] = useState("");
  const { isBusy, problem, run } = useAction();
  const kind = PHOTO_KINDS.find(([key]) => key === photo.kind)[1];

  useEffect(() => {
    let url = "";
    let active = true;
    getPhoto(photo.id)
      .then((next) => {
        url = next;
        if (active) setAddress(next);
        else URL.revokeObjectURL(next);
      })
      .catch(() => {});
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [photo.id]);

  const answer = (action) =>
    run(async () => {
      keepChange(photo.placeId, await answerPhoto(photo.id, action));
      onDone();
    });

  return (
    <li className="admin-card admin-card--photo">
      {address ? <img src={address} alt={`${kind} sent for ${photo.name}`} /> : <span className="admin-card__wait">Loading photo</span>}
      <div>
        <h3>{photo.name}</h3>
        <p className="admin-card__said">{kind}, sent on {photo.on}</p>
        <Where place={{ ...photo, id: photo.placeId }} />
        <div className="admin-card__actions">
          <button type="button" className="button button--primary" disabled={isBusy || !address} onClick={() => answer("approve")}>Show on the site</button>
          <button type="button" className="button" disabled={isBusy} onClick={() => answer("delete")}>Delete photo</button>
        </div>
        <p className="admin-card__problem" role="status">{problem}</p>
      </div>
    </li>
  );
};

const Inbox = ({ inbox, onChange }) => {
  const { reports, photos } = inbox;
  if (reports.length + photos.length === 0) {
    return (
      <div className="notice">
        <h2>Nothing to review</h2>
        <p>Reports and photos from visitors wait here until you've looked at them.</p>
      </div>
    );
  }
  return (
    <>
      {reports.length > 0 && (
        <section className="admin__part">
          <h2>What visitors reported</h2>
          <p>Nothing changes on the site until you choose. A report can be wrong, so check first.</p>
          <ul className="admin-cards">
            {reports.map((report) => (
              <Report
                key={report.key}
                report={report}
                onDone={() => onChange((current) => ({ ...current, reports: current.reports.filter(({ key }) => key !== report.key) }))}
              />
            ))}
          </ul>
        </section>
      )}
      {photos.length > 0 && (
        <section className="admin__part">
          <h2>Photos to approve</h2>
          <p>Delete any that show someone's face, or that came from another website.</p>
          <ul className="admin-cards">
            {photos.map((photo) => (
              <WaitingPhoto
                key={photo.id}
                photo={photo}
                onDone={() => onChange((current) => ({ ...current, photos: current.photos.filter(({ id }) => id !== photo.id) }))}
              />
            ))}
          </ul>
        </section>
      )}
    </>
  );
};

export default Inbox;
