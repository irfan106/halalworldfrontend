import React from "react";
import { toggleSaved, useSavedPlaces } from "../../lib/savedPlaces";
import { t } from "../../lib/i18n";

const SaveButton = ({ place, compact }) => {
  const isSaved = useSavedPlaces().some((item) => item.id === place.id);
  return (
    <button
      type="button"
      className={compact ? "save-button" : "button save-button--full"}
      aria-pressed={isSaved}
      aria-label={compact ? t("Save {name}", { name: place.name }) : undefined}
      title={compact ? (isSaved ? t("Remove from saved") : t("Save")) : undefined}
      onClick={() => toggleSaved(place)}
    >
      {/* The fill rises inside the outline when a place is saved. */}
      <svg className="bookmark" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">
        <path className="bookmark__fill" d="M6 4h12v16.5l-6-4-6 4Z" />
        <path className="bookmark__line" d="M6 4h12v16.5l-6-4-6 4Z" />
      </svg>
      {!compact && (isSaved ? t("Saved") : t("Save"))}
    </button>
  );
};

export default SaveButton;
