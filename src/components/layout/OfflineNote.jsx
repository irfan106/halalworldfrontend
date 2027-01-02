import React from "react";
import { Link } from "react-router-dom";
import OfflineIcon from "@mui/icons-material/CloudOff";
import { useIsOnline } from "../../lib/offline";
import { t } from "../../lib/i18n";

const OfflineNote = () => {
  const isOnline = useIsOnline();
  return (
    <div role="status">
      {!isOnline && (
        <div className="offline-note">
          <p className="wrap">
            <OfflineIcon aria-hidden="true" />
            <span>
              {t("No internet. Saved places, prayer times, E-numbers and store words still work.")}{" "}
              <Link to="/app#offline">{t("What else works")}</Link>
            </span>
          </p>
        </div>
      )}
    </div>
  );
};

export default OfflineNote;
