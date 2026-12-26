// Counts page views with GoatCounter, which uses no cookies. This doesn't load
// their script: that one also sends what follows the "?", and here that can be
// something a visitor typed. Only what is in visitUrl leaves the browser.
import { useEffect } from "react";
import { SITE } from "./pageMeta";

// The account's name, as in https://NAME.goatcounter.com. Empty turns counting off.
const ACCOUNT = "halalworld";

export const COUNTS_VISITS = Boolean(ACCOUNT);

// Skips redirects and pages passed through, and lets the page set its title.
const WAIT = 1000;

export const visitUrl = ({ account, path, title, referrer, width }) =>
  `https://${account}.goatcounter.com/count?${new URLSearchParams({
    p: path,
    t: title,
    r: referrer,
    s: width,
    // Stops browsers from reusing the last answer.
    rnd: Math.random().toString(36).slice(2, 7),
  })}`;

// Only the live site counts, and not for automated browsers.
const canCount = () => COUNTS_VISITS && window.location.origin === SITE && !navigator.webdriver;

let isFirstView = true;

export const useVisitCount = (path) => {
  useEffect(() => {
    if (!canCount()) return undefined;
    const timer = setTimeout(() => {
      const url = visitUrl({
        account: ACCOUNT,
        path,
        title: document.title,
        // Where they came from matters once, not again for every page.
        referrer: isFirstView ? document.referrer : "",
        width: window.screen.width,
      });
      isFirstView = false;
      // A blocked or failed count is fine. The site doesn't depend on it.
      navigator.sendBeacon?.(url);
    }, WAIT);
    return () => clearTimeout(timer);
  }, [path]);
};
