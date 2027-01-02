import React from "react";
import CloseIcon from "@mui/icons-material/Close";
import UndoIcon from "@mui/icons-material/Undo";
import { t } from "../../lib/i18n";

// Says what was just taken away, and puts it back.
const UndoBar = ({ verb = t("Removed"), what, onUndo, onDismiss }) => (
  <div className="saved-undo" role="status">
    <p>
      {verb} <strong>{what}</strong>
    </p>
    <button type="button" className="text-button" onClick={onUndo}>
      <UndoIcon aria-hidden="true" />
      {t("Put it back")}
    </button>
    <button type="button" className="menu-button" aria-label={t("Dismiss")} onClick={onDismiss}>
      <CloseIcon />
    </button>
  </div>
);

export default UndoBar;
