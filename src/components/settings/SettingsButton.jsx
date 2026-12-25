import React, { useState } from "react";
import { Drawer } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import TuneIcon from "@mui/icons-material/Tune";
import { FILTERS } from "../../lib/places";
import { setTextSize, TEXT_SIZES, toggleRule, useRules, useTextSize } from "../../lib/preferences";
import { FactIcon } from "../icons";
import "./settings.css";

const SettingsButton = () => {
  const [open, setOpen] = useState(false);
  const rules = useRules();
  const textSize = useTextSize();

  return (
    <>
      <button type="button" className="nav-link settings-button" onClick={() => setOpen(true)}>
        <TuneIcon aria-hidden="true" />
        <span className="nav-link__label">My rules</span>
        {rules.length > 0 && <span className="nav-count">{rules.length}</span>}
      </button>
      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        PaperProps={{ className: "settings", "aria-labelledby": "settings-title" }}
      >
        <div className="settings__head">
          <h2 id="settings-title">My halal rules</h2>
          <button type="button" className="menu-button" aria-label="Close" onClick={() => setOpen(false)}>
            <CloseIcon />
          </button>
        </div>
        <p>
          Choose what matters to you once. Every list, route and city guide then shows only
          restaurants that say they meet it.
        </p>
        <ul className="settings__rules">
          {FILTERS.map(({ key, label, value }) => (
            <li key={key}>
              <label>
                <FactIcon fact={key} value={value} />
                <span>{label}</span>
                <input type="checkbox" role="switch" checked={rules.includes(key)} onChange={() => toggleRule(key)} />
              </label>
            </li>
          ))}
        </ul>
        <p className="settings__note">
          Many places haven't stated every detail, so more rules means fewer results.
        </p>

        <fieldset className="settings__size">
          <legend>Text size</legend>
          <div>
            {TEXT_SIZES.map(([size, label]) => (
              <label key={size}>
                <input
                  type="radio"
                  name="text-size"
                  checked={textSize === size}
                  onChange={() => setTextSize(size)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="settings__note">These choices stay on this device.</p>
        <button type="button" className="button button--primary" onClick={() => setOpen(false)}>
          Done
        </button>
      </Drawer>
    </>
  );
};

export default SettingsButton;
