import React from "react";
import CloseIcon from "@mui/icons-material/Close";
import UndoIcon from "@mui/icons-material/Undo";

// Says what was just taken away, and puts it back.
const UndoBar = ({ verb = "Removed", what, onUndo, onDismiss }) => (
  <div className="saved-undo" role="status">
    <p>
      {verb} <strong>{what}</strong>
    </p>
    <button type="button" className="text-button" onClick={onUndo}>
      <UndoIcon aria-hidden="true" />
      Put it back
    </button>
    <button type="button" className="menu-button" aria-label="Dismiss" onClick={onDismiss}>
      <CloseIcon />
    </button>
  </div>
);

export default UndoBar;
