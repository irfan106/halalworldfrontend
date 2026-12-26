import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import SuggestIcon from "@mui/icons-material/AddLocationAltOutlined";
import ReportIcon from "@mui/icons-material/FlagOutlined";
import MailIcon from "@mui/icons-material/MailOutline";
import SendIcon from "@mui/icons-material/Send";
import { EMAIL, sendMessage, toMailto } from "../../lib/message";
import usePageTitle from "../../lib/usePageTitle";
import { EntryFields, Field } from "./EntryFields";
import { LetterScene, MapScene } from "./MapScene";
import ReportSlip from "./ReportSlip";
import "../explore/explore.css";
import "./contact.css";

const PURPOSES = {
  addition: {
    label: "Suggest a place",
    intro: "Know somewhere we're missing? Put it on the map for the next traveller.",
    subject: "New Listing",
    button: "Send suggestion",
    Icon: SuggestIcon,
    addMore: "Add another suggestion",
  },
  correction: {
    label: "Report a mistake",
    intro: "Closed, moved or no longer halal? Tell us what's wrong.",
    subject: "Correction Request",
    button: "Send report",
    Icon: ReportIcon,
    addMore: "Add another mistake",
  },
  general: {
    label: "Something else",
    title: "Write to us",
    intro: "A question, an idea or anything else about Halal World.",
    subject: "General Inquiry",
    button: "Send message",
    Icon: MailIcon,
  },
};

const KINDS = ["Restaurant", "Mosque", "Enumber"];

export const Contact = () => {
  const [params, setParams] = useSearchParams();
  const type = PURPOSES[params.get("type")] ? params.get("type") : "general";
  const purpose = PURPOSES[type];
  const title = purpose.title || purpose.label;
  usePageTitle(title);

  const [person, setPerson] = useState({ name: "", email: "" });
  const [message, setMessage] = useState("");
  // "Report a mistake" links on a place fill in which place it is.
  const [entries, setEntries] = useState(() => [
    {
      id: 1,
      errorType: KINDS.includes(params.get("kind")) ? params.get("kind") : "",
      location: params.get("name") || "",
      url: params.get("url") || "",
    },
  ]);
  const [activeId, setActiveId] = useState(1);
  const [status, setStatus] = useState("idle");
  const details = { subject: purpose.subject, type, entries, message, person };
  const active = entries.find(({ id }) => id === activeId) || entries[0];

  const changePerson = (event) =>
    setPerson((current) => ({ ...current, [event.target.name]: event.target.value }));

  const changeEntry = (id, name, value) => {
    setActiveId(id);
    setEntries((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, [name]: value } : entry))
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("sending");
    try {
      await sendMessage(details);
      setStatus("sent");
      setMessage("");
      setEntries([{ id: Date.now(), errorType: "", location: "", url: "" }]);
    } catch (error) {
      console.error("Message sending failed:", error);
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <div className="wrap notice" role="status">
        <h1>Message sent</h1>
        <p>
          We'll read it and reply to {person.email} if we need to know more. You can also join our{" "}
          <a href="https://t.me/+DiLXpa9pNHFiN2U1" target="_blank" rel="noopener noreferrer">
            Telegram channel
          </a>
          .
        </p>
        <button type="button" className="button" onClick={() => setStatus("idle")}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <>
      <header className="explore-head explore-head--page">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>{title}</h1>
            <p>{purpose.intro}</p>
            <div className="pills">
              {Object.entries(PURPOSES).map(([key, { label, Icon }]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={type === key}
                  onClick={() => setParams({ type: key }, { replace: true })}
                >
                  <Icon aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </div>
          {type === "general" ? <LetterScene /> : <MapScene type={type} kind={active.errorType} />}
        </div>
      </header>

      <div className="wrap contact">
        <form className="contact__form" onSubmit={handleSubmit}>
          {type !== "general" && (
            <>
              {entries.map((entry, position) => (
                <EntryFields
                  key={entry.id}
                  type={type}
                  entry={entry}
                  position={position}
                  onChange={(name, value) => changeEntry(entry.id, name, value)}
                  onRemove={
                    entries.length > 1
                      ? () => setEntries((current) => current.filter((item) => item.id !== entry.id))
                      : undefined
                  }
                />
              ))}
              <button
                type="button"
                className="button contact__add"
                onClick={() =>
                  setEntries((current) => [...current, { id: Date.now(), errorType: "", location: "", url: "" }])
                }
              >
                <AddIcon aria-hidden="true" />
                {purpose.addMore}
              </button>
            </>
          )}

          <Field
            id="message"
            label={type === "general" ? "Message" : "Anything else"}
            optional={type !== "general"}
            multiline
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />

          <div className="contact__pair">
            <Field id="name" name="name" label="Your name" autoComplete="name" value={person.name} onChange={changePerson} />
            <Field
              id="email"
              name="email"
              type="email"
              label="Your email"
              autoComplete="email"
              hint="Only used to reply to you."
              value={person.email}
              onChange={changePerson}
            />
          </div>

          {status === "failed" && (
            <div className="contact__error" role="alert">
              <p>
                Your message wasn't sent. Check your connection and try again, or send it from your email app.
              </p>
              <a className="button" href={toMailto(details)}>
                <MailIcon aria-hidden="true" />
                Open in my email app
              </a>
            </div>
          )}

          <div className="contact__send">
            <button type="submit" className="button button--primary" disabled={status === "sending"}>
              <SendIcon aria-hidden="true" />
              {status === "sending" ? "Sending…" : purpose.button}
            </button>
            <p>
              Or write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
          </div>
        </form>
        <ReportSlip type={type} entries={entries} message={message} person={person} />
      </div>
    </>
  );
};
