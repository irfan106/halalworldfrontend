import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import emailjs from "@emailjs/browser";
import usePageTitle from "../../lib/usePageTitle";
import { EntryFields, Field } from "./EntryFields";
import "./contact.css";

const EMAIL = "world.halal123@gmail.com";

const PURPOSES = {
  addition: { label: "Suggest a place", subject: "New Listing", button: "Send suggestion", addMore: "Add another place" },
  correction: { label: "Report a mistake", subject: "Correction Request", button: "Send report", addMore: "Add another mistake" },
  general: { label: "Something else", subject: "General Inquiry", button: "Send message" },
};

const KINDS = ["Restaurant", "Mosque", "Enumber"];

const isConfigured = Boolean(
  process.env.REACT_APP_EMAILJS_SERVICE_ID &&
    process.env.REACT_APP_EMAILJS_TEMPLATE_ID &&
    process.env.REACT_APP_EMAILJS_PUBLIC_KEY
);

export const Contact = () => {
  usePageTitle("Contact");
  const [params, setParams] = useSearchParams();
  const type = PURPOSES[params.get("type")] ? params.get("type") : "general";
  const purpose = PURPOSES[type];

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
  const [status, setStatus] = useState("idle");

  const changePerson = (event) =>
    setPerson((current) => ({ ...current, [event.target.name]: event.target.value }));

  const changeEntry = (id, name, value) =>
    setEntries((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, [name]: value } : entry))
    );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isConfigured) {
      setStatus("unavailable");
      return;
    }
    setStatus("sending");

    const now = new Date();
    const sentEntries = type === "general" ? [] : entries;
    try {
      await emailjs.send(
        process.env.REACT_APP_EMAILJS_SERVICE_ID,
        process.env.REACT_APP_EMAILJS_TEMPLATE_ID,
        {
          to_email: EMAIL,
          from_name: person.name,
          from_email: person.email,
          subject: purpose.subject,
          customer_name: person.name || "Not provided",
          customer_email: person.email || "Not provided",
          timestamp: now.toLocaleString("en-US", {
            weekday: "short",
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          form_type: type,
          message_content: message || "No message provided",
          entries_data: JSON.stringify(sentEntries, null, 2),
          current_year: now.getFullYear().toString(),
          organization: "Halal World",
          has_entries: sentEntries.length > 0 ? "yes" : "no",
          first_entry_type: sentEntries[0]?.errorType || "None",
          first_entry_location: sentEntries[0]?.location || "None",
        },
        process.env.REACT_APP_EMAILJS_PUBLIC_KEY
      );
      setStatus("sent");
      setMessage("");
      setEntries([{ id: Date.now(), errorType: "", location: "", url: "" }]);
    } catch (error) {
      console.error("Email sending failed:", error);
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
    <div className="wrap contact">
      <header className="page-head">
        <h1>Contact us</h1>
        <p>
          Tell us about a place we're missing or a detail that's wrong. You can also write to{" "}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>
      </header>

      <form className="contact__form" onSubmit={handleSubmit}>
        <fieldset className="purpose">
          <legend>What's it about?</legend>
          {Object.entries(PURPOSES).map(([key, { label }]) => (
            <label key={key}>
              <input
                type="radio"
                name="purpose"
                checked={type === key}
                onChange={() => setParams({ type: key }, { replace: true })}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>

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
              className="text-button contact__add"
              onClick={() =>
                setEntries((current) => [...current, { id: Date.now(), errorType: "", location: "", url: "" }])
              }
            >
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

        {(status === "failed" || status === "unavailable") && (
          <p className="contact__error" role="alert">
            {status === "failed"
              ? "Your message wasn't sent. Check your connection and try again, or email "
              : "This form isn't connected to email yet, so your message wasn't sent. Please email "}
            <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(purpose.subject)}`}>{EMAIL}</a>.
          </p>
        )}

        <button type="submit" className="button button--primary" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : purpose.button}
        </button>
      </form>
    </div>
  );
};
