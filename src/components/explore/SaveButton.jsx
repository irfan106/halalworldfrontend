import React from "react";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import { toggleSaved, useSavedPlaces } from "../../lib/savedPlaces";

const SaveButton = ({ place, compact }) => {
  const isSaved = useSavedPlaces().some((item) => item.id === place.id);
  const Icon = isSaved ? BookmarkIcon : BookmarkBorderIcon;
  return (
    <button
      type="button"
      className={compact ? "save-button" : "button"}
      aria-pressed={isSaved}
      aria-label={compact ? `Save ${place.name}` : undefined}
      title={compact ? (isSaved ? "Remove from saved" : "Save") : undefined}
      onClick={() => toggleSaved(place)}
    >
      <Icon aria-hidden="true" />
      {!compact && (isSaved ? "Saved" : "Save")}
    </button>
  );
};

export default SaveButton;
