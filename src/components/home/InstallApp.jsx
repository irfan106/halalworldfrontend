import React from "react";
import { Link } from "react-router-dom";
import { isOpenedAsApp, useInstall } from "../../lib/install";
import { PhoneAppIcon } from "../icons";
import PhoneScene from "../trip/PhoneScene";
import "./install-app.css";
import { t } from "../../lib/i18n";

// Opens the browser's own install window. Safari and Firefox have none, so there
// it leads to the steps instead.
export const InstallButton = ({ className, onChoose, label = t("Install the app") }) => {
  const install = useInstall();
  if (isOpenedAsApp()) return null;
  return install ? (
    <button
      type="button"
      className={className}
      onClick={() => {
        install();
        onChoose?.();
      }}
    >
      <PhoneAppIcon />
      {label}
    </button>
  ) : (
    <Link className={className} to="/app" onClick={onChoose}>
      <PhoneAppIcon />
      {label}
    </Link>
  );
};

const InstallApp = () =>
  !isOpenedAsApp() && (
    <section className="wrap home-section" aria-labelledby="install-app-title">
      <div className="install-app">
        <div>
          <h2 id="install-app-title">{t("Keep it on your phone")}</h2>
          <p>
            {t("Halal World installs like an app, free and without an account. Saved places, prayer times and E-numbers open without internet too.")}
          </p>
          <div className="install-app__actions">
            <InstallButton className="button button--primary" />
            <Link className="button" to="/app#offline">{t("What works offline")}</Link>
          </div>
        </div>
        <PhoneScene />
      </div>
    </section>
  );

export default InstallApp;
