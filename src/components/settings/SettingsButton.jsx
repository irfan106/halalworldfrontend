import React, { useState } from "react";
import { Drawer, useMediaQuery } from "@mui/material";
import TuneIcon from "@mui/icons-material/Tune";
import { useRules } from "../../lib/preferences";
import RulesPanel from "./RulesPanel";
import "./settings.css";
import { LANGUAGE, t } from "../../lib/i18n";

const SettingsButton = ({ className = "nav-link" }) => {
  const [open, setOpen] = useState(false);
  const isWide = useMediaQuery("(min-width: 761px)", { noSsr: true });
  const rules = useRules();
  const close = () => setOpen(false);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        <TuneIcon aria-hidden="true" />
        <span>{t("My rules")}</span>
        {rules.length > 0 && <span className="nav-count">{rules.length}</span>}
      </button>
      <Drawer
        anchor={!isWide ? "bottom" : LANGUAGE.isRightToLeft ? "left" : "right"}
        open={open}
        onClose={close}
        PaperProps={{ role: "dialog", "aria-modal": true, className: isWide ? "settings settings--side" : "settings", "aria-labelledby": "settings-title" }}
      >
        <RulesPanel onClose={close} />
      </Drawer>
    </>
  );
};

export default SettingsButton;
