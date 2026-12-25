import React from "react";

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

// One place or mistake. The names match the fields in the email template.
export const EntryFields = ({ type, entry, position, onChange, onRemove }) => {
  const field = (name) => ({
    id: `${name}-${entry.id}`,
    value: entry[name] || "",
    onChange: (event) => onChange(name, event.target.value),
  });
  const isCorrection = type === "correction";

  return (
    <fieldset className="entry">
      <legend className="visually-hidden">{`${isCorrection ? "Mistake" : "Place"} ${position + 1}`}</legend>
      <div className="contact__pair">
        <div className="form-field">
          <label htmlFor={`errorType-${entry.id}`}>Type</label>
          <select className="field" required {...field("errorType")}>
            <option value="" disabled>
              Choose one
            </option>
            <option value="Restaurant">Restaurant</option>
            <option value="Mosque">Mosque or prayer room</option>
            <option value="Enumber">E-number</option>
          </select>
        </div>
        <Field label="Name and city" {...field("location")} />
      </div>
      {isCorrection ? (
        <>
          <Field label="What's wrong?" multiline {...field("subject")} />
          <Field label="What should it say?" multiline {...field("correctInfo")} />
          <Field label="Link to the page" optional {...field("url")} />
        </>
      ) : (
        <Field
          label="Details"
          multiline
          hint="A website or map link helps us check it."
          {...field("details")}
        />
      )}
      {onRemove && (
        <button type="button" className="text-button" onClick={onRemove}>
          {isCorrection ? "Remove this mistake" : "Remove this place"}
        </button>
      )}
    </fieldset>
  );
};
