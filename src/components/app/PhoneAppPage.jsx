import React from "react";
import WorksIcon from "@mui/icons-material/Check";
import NeedsIcon from "@mui/icons-material/Wifi";
import { OFFLINE, PHONE_STEPS } from "../../data/phoneApp";
import { isOpenedAsApp, useInstall } from "../../lib/install";
import { PAGES } from "../../lib/pageMeta";
import usePageTitle from "../../lib/usePageTitle";
import { PhoneAppIcon } from "../icons";
import PhoneScene from "../trip/PhoneScene";
import "../explore/explore.css";
import "./phone-app.css";

const Points = ({ items, Icon }) => (
  <dl className="offline-points">
    {items.map(([name, text]) => (
      <div key={name}>
        <Icon aria-hidden="true" />
        <dt>{name}</dt>
        <dd>{text}</dd>
      </div>
    ))}
  </dl>
);

const PhoneAppPage = () => {
  usePageTitle(PAGES["/app"].title);
  const install = useInstall();

  return (
    <>
      <header className="explore-head explore-head--page">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>Halal World on your phone</h1>
            <p>
              {isOpenedAsApp()
                ? "You're using it now. Open it once with internet before you travel, so everything is on your device."
                : "Open it from your home screen like any other app. It's free, and there's nothing to download from a store."}
            </p>
            {install && (
              <button type="button" className="button button--primary" onClick={install}>
                <PhoneAppIcon />
                Install on this device
              </button>
            )}
          </div>
          <PhoneScene />
        </div>
      </header>

      <div className="wrap phone-app">
        <section aria-labelledby="install-title">
          <h2 id="install-title">Put it on your home screen</h2>
          <ul className="install-cards">
            {PHONE_STEPS.map(({ id, title, steps, source: [name, url] }) => (
              <li key={id} id={id}>
                <h3>{title}</h3>
                <ol>
                  {steps.map(([step, note]) => (
                    <li key={step}>
                      {step}
                      {note && <small>{note}</small>}
                    </li>
                  ))}
                </ol>
                <a className="source" href={url} target="_blank" rel="noopener noreferrer">{name}</a>
              </li>
            ))}
          </ul>
          <p className="phone-app__note">
            On an iPhone, add it to your home screen first and save your places there. Places you saved in Safari may not
            move across. Safari also{" "}
            <a href="https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/" target="_blank" rel="noopener noreferrer">
              clears a website's data
            </a>{" "}
            after seven days of browsing without a visit to it.
          </p>
        </section>

        <section id="offline" aria-labelledby="offline-title">
          <h2 id="offline-title">Without internet</h2>
          <p>Open the site once while you're connected. After that it opens on a plane or underground too.</p>
          <div className="offline-cards">
            <div className="offline-card">
              <h3>Still works</h3>
              <Points items={OFFLINE.works} Icon={WorksIcon} />
            </div>
            <div className="offline-card offline-card--needs">
              <h3>Needs internet</h3>
              <Points items={OFFLINE.needs} Icon={NeedsIcon} />
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default PhoneAppPage;
