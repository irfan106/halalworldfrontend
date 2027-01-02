import React, { useEffect, useState } from "react";
import ShareIcon from "@mui/icons-material/IosShare";
import { t } from "../../lib/i18n";

// Opens the phone's own share sheet, or copies the link where there isn't one.
const ShareButton = ({ title, path, label = t("Share"), isPrimary }) => {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  const share = async () => {
    const url = window.location.origin + path;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setMessage(t("Link copied"));
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (error.name !== "AbortError") setMessage(t("Couldn't copy link"));
    }
  };

  return (
    <button type="button" className={isPrimary ? "button button--primary" : "button"} onClick={share}>
      <ShareIcon aria-hidden="true" />
      <span aria-live="polite">{message || label}</span>
    </button>
  );
};

export default ShareButton;
