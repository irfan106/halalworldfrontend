import React, { useId } from "react";
import { t } from "../../lib/i18n";

// A row of round pictures to choose one from. Choosing it again clears it.
// Each option: { key, label, count, backdrop, art }.
const PicturePicker = ({ title, options, value, onChange }) => {
  const id = useId();
  return (
    <section className="picture-picker" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <div role="group" aria-labelledby={id}>
        {options.map(({ key, label, count, backdrop, art }) => (
          <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(value === key ? "" : key)}>
            <span className="picture-picker__art" style={{ background: backdrop }}>
              {art}
            </span>
            <strong>{t(label)}</strong>
            <small>{count?.toLocaleString("en") ?? "\u00a0"}</small>
          </button>
        ))}
      </div>
    </section>
  );
};

export default PicturePicker;
