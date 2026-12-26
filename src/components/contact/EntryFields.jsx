import React from "react";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import PrayerArt from "../explore/PrayerArt";

const KINDS = [
  { value: "Restaurant", label: "Restaurant", art: <PrayerArt kind="restaurant" /> },
  { value: "Mosque", label: "Mosque or prayer room", art: <PrayerArt kind="mosque" /> },
  { value: "Enumber", label: "E-number", art: <b>E</b> },
];

export const Field = ({ id, label, optional, multiline, hint, ...props }) => {
  const Input = multiline ? "textarea" : "input";
  return (
    <div className="form-field">
      <label htmlFor={id}>
        {label}
        {optional && <span> (optional)</span>}
      </label>
      <Input
        id={id}
        className="field"
        required={!optional}
        aria-describedby={hint ? `${id}-hint` : undefined}
        {...props}
      />
      {hint && (
        <p id={`${id}-hint`} className="form-field__hint">
          {hint}
        </p>
      )}
    </div>
  );
};

// One place or mistake. The names match the ones lib/message.js sends.
export const EntryFields = ({ type, entry, position, onChange, onRemove }) => {
  const field = (name) => ({
    id: `${name}-${entry.id}`,
    value: entry[name] || "",
    onChange: (event) => onChange(name, event.target.value),
  });
  const isCorrection = type === "correction";
  const isAdditive = entry.errorType === "Enumber";
  const thing = isCorrection ? "Mistake" : "Suggestion";

  return (
    <fieldset className="entry">
      <legend className={onRemove ? undefined : "visually-hidden"}>{`${thing} ${position + 1}`}</legend>
      <div className="kinds" role="radiogroup" aria-label={isCorrection ? "Where is the mistake?" : "What is it?"}>
        <p aria-hidden="true">{isCorrection ? "Where is the mistake?" : "What is it?"}</p>
        {KINDS.map(({ value, label, art }) => (
          <label key={value} className={`kinds__${value.toLowerCase()}`}>
            <input
              type="radio"
              name={`kind-${entry.id}`}
              required
              checked={entry.errorType === value}
              onChange={() => onChange("errorType", value)}
            />
            <span>
              <i>{art}</i>
              {label}
            </span>
          </label>
        ))}
      </div>
      <Field
        label={isAdditive ? "Which E-number?" : "Name and city"}
        placeholder={isAdditive ? "For example E471" : undefined}
        {...field("location")}
      />
      {isCorrection ? (
        <>
          <Field label="What's wrong?" multiline {...field("subject")} />
          <Field label="What should it say?" multiline {...field("correctInfo")} />
          <Field label="Link to the page" optional {...field("url")} />
        </>
      ) : (
        <Field
          label={isAdditive ? "What do you know about it?" : "Tell us about it"}
          multiline
          hint={
            isAdditive
              ? "A link to where you read it helps us check."
              : "What they serve or where to find it. A website or map link helps us check."
          }
          {...field("details")}
        />
      )}
      {onRemove && (
        <button type="button" className="text-button" onClick={onRemove}>
          <DeleteIcon aria-hidden="true" />
          {isCorrection ? "Remove this mistake" : "Remove this suggestion"}
        </button>
      )}
    </fieldset>
  );
};
