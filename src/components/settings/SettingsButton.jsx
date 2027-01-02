import React, { useState } from "react";
import TuneIcon from "../../icons/Tune";
import { useMediaQuery } from "../../lib/useMediaQuery";
import { useRules } from "../../lib/preferences";
import SidePanel from "../layout/SidePanel";
import RulesPanel from "./RulesPanel";
import "./settings.css";
import { t } from "../../lib/i18n";

const SettingsButton = ({ className = "nav-link" }) => {
  const [open, setOpen] = useState(false);
  const isWide = useMediaQuery("(min-width: 761px)");
  const rules = useRules();
  const close = () => setOpen(false);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        <TuneIcon aria-hidden="true" />
        <span>{t("My rules")}</span>
        {rules.length > 0 && <span className="nav-count">{rules.length}</span>}
      </button>
      <SidePanel
        from={isWide ? "end" : "below"}
        open={open}
        onClose={close}
        className={isWide ? "settings settings--side" : "settings"}
        labelledBy="settings-title"
      >
        <RulesPanel onClose={close} />
      </SidePanel>
    </>
  );
};

export default SettingsButton;
