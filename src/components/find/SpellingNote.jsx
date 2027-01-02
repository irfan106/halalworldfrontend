import React from "react";
import { t, tx } from "../../lib/i18n";

// Says when a search used another spelling, or offers one.
const SpellingNote = ({ query, corrected, suggestion, onPick }) => {
  if (!corrected && !suggestion) return null;
  return (
    <p className="explore__message" role="status">
      {corrected && t("Nothing matches “{query}” exactly, so this shows “{corrected}”.", { query, corrected }) + " "}
      {suggestion &&
        tx("Did you mean <a>{suggestion}</a>?", {
          a: (words) => (
            <button key="a" type="button" className="text-button" onClick={() => onPick(suggestion)}>
              {words}
            </button>
          ),
        }, { suggestion })}
    </p>
  );
};

export default SpellingNote;
