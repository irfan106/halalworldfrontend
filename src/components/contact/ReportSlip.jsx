import React from "react";

const KIND_NAMES = { Restaurant: "Restaurant", Mosque: "Mosque or prayer room", Enumber: "E-number" };

const Blank = ({ children }) => <span className="slip__blank">{children}</span>;

const Entry = ({ type, entry }) => (
  <li>
    <p className="slip__kind">{KIND_NAMES[entry.errorType] || <Blank>What it is</Blank>}</p>
    <h3>{entry.location || <Blank>Its name</Blank>}</h3>
    {type === "correction" ? (
      <>
        <p>{entry.subject ? <del>{entry.subject}</del> : <Blank>What's wrong</Blank>}</p>
        <p>{entry.correctInfo ? <ins>{entry.correctInfo}</ins> : <Blank>What it should say</Blank>}</p>
      </>
    ) : (
      <p>{entry.details || <Blank>{entry.errorType === "Enumber" ? "What you know about it" : "What they serve and where"}</Blank>}</p>
    )}
  </li>
);

// Shows the message as it will arrive, filling in while someone types. The
// form already says all of this, so screen readers skip it.
const ReportSlip = ({ type, entries, message, person }) => (
  <aside className="slip" aria-hidden="true">
    <p className="slip__title">What we'll get</p>
    {type !== "general" && (
      <ul>
        {entries.map((entry) => (
          <Entry key={entry.id} type={type} entry={entry} />
        ))}
      </ul>
    )}
    {(type === "general" || message) && <p className="slip__message">{message || <Blank>Your message</Blank>}</p>}
    <p className="slip__from">From {person.name || <Blank>your name</Blank>}</p>
  </aside>
);

export default ReportSlip;
