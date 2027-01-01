import React from "react";

// Says when a search used another spelling, or offers one.
const SpellingNote = ({ query, corrected, suggestion, onPick }) => {
  if (!corrected && !suggestion) return null;
  return (
    <p className="explore__message" role="status">
      {corrected && `Nothing matches “${query}” exactly, so this shows “${corrected}”. `}
      {suggestion && (
        <>
          Did you mean{" "}
          <button type="button" className="text-button" onClick={() => onPick(suggestion)}>
            {suggestion}
          </button>
          ?
        </>
      )}
    </p>
  );
};

export default SpellingNote;
