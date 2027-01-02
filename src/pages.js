import React, { lazy, useState } from "react";
import { LANGUAGE_BASE } from "./lib/i18n";
import { pageNameOf } from "./lib/pageNames";

// A new version of the site replaces the files of the old one. Someone who still
// has the old one open gets the new one by loading this address again, once.
const RELOADED = "halalworld.reloaded";
const openAgain = (error) => {
  const isRecent = Date.now() - Number(sessionStorage.getItem(RELOADED)) < 60 * 1000;
  if (isRecent || navigator.onLine === false) throw error;
  sessionStorage.setItem(RELOADED, String(Date.now()));
  window.location.reload();
  // The loading rows stay until the page is replaced.
  return new Promise(() => {});
};

// A page whose code is loaded when it's needed. Once it is here it shows at
// once, without the loading rows in between.
const page = (load) => {
  let Loaded = null;
  const preload = () =>
    load().then((module) => {
      Loaded = module.default;
      return module;
    });
  const Later = lazy(() => preload().catch(openAgain));
  const Page = (props) => {
    // Chosen once: changing it would start the page again and lose its state.
    const [Content] = useState(() => Loaded || Later);
    return <Content {...props} />;
  };
  Page.preload = preload;
  return Page;
};

export const PAGES = {
  home: page(() => import(/* webpackChunkName: "page-home" */ "./components/home/Home")),
  list: page(() => import(/* webpackChunkName: "page-list" */ "./components/explore/ExplorePage")),
  place: page(() => import(/* webpackChunkName: "page-place" */ "./components/place/PlacePage")),
  shops: page(() => import(/* webpackChunkName: "page-shops" */ "./components/shops/ShopsPage")),
  search: page(() => import(/* webpackChunkName: "page-search" */ "./components/find/SearchPage")),
  near: page(() => import(/* webpackChunkName: "page-near" */ "./components/find/NearPage")),
  qibla: page(() => import(/* webpackChunkName: "page-qibla" */ "./components/pray/QiblaPage")),
  "travel-prayers": page(() => import(/* webpackChunkName: "page-travel-prayers" */ "./components/pray/TravelPrayersPage")),
  "prayer-calendar": page(() => import(/* webpackChunkName: "page-prayer-calendar" */ "./components/pray/PrayerCalendarPage")),
  trip: page(() => import(/* webpackChunkName: "page-trip" */ "./components/trip/TripPage")),
  route: page(() => import(/* webpackChunkName: "page-route" */ "./components/trip/RoutePlanner")),
  guide: page(() => import(/* webpackChunkName: "page-guide" */ "./components/trip/GuidePage")),
  ramadan: page(() => import(/* webpackChunkName: "page-ramadan" */ "./components/trip/RamadanPage")),
  airports: page(() => import(/* webpackChunkName: "page-airports" */ "./components/trip/AirportsPage")),
  "convenience-stores": page(() => import(/* webpackChunkName: "page-convenience-stores" */ "./components/trip/StoreGuidePage")),
  questions: page(() => import(/* webpackChunkName: "page-questions" */ "./components/trip/QuestionsPage")),
  numbers: page(() => import(/* webpackChunkName: "page-numbers" */ "./components/ingredients/IngredientsPage")),
  number: page(() => import(/* webpackChunkName: "page-number" */ "./components/ingredients/AdditivePage")),
  swaps: page(() => import(/* webpackChunkName: "page-swaps" */ "./components/swaps/SwapsPage")),
  saved: page(() => import(/* webpackChunkName: "page-saved" */ "./components/saved/SavedPage")),
  compare: page(() => import(/* webpackChunkName: "page-compare" */ "./components/saved/ComparePage")),
  "trip-plan": page(() => import(/* webpackChunkName: "page-trip-plan" */ "./components/saved/TripPlanPage")),
  "shopping-list": page(() => import(/* webpackChunkName: "page-shopping-list" */ "./components/saved/ShoppingListPage")),
  about: page(() => import(/* webpackChunkName: "page-about" */ "./components/about/About")),
  contact: page(() => import(/* webpackChunkName: "page-contact" */ "./components/contact")),
  app: page(() => import(/* webpackChunkName: "page-app" */ "./components/app/PhoneAppPage")),
  admin: page(() => import(/* webpackChunkName: "admin" */ "./components/admin/AdminPage")),
};

// Loads the code of the page at this address. A failed try isn't a problem
// here: opening the page tries again, and says so if that fails too.
export const preloadPage = (pathname) => {
  const isOurs = !LANGUAGE_BASE || pathname === LANGUAGE_BASE || pathname.startsWith(`${LANGUAGE_BASE}/`);
  const name = isOurs && pageNameOf(pathname.slice(LANGUAGE_BASE.length) || "/");
  return name ? PAGES[name].preload().catch(() => {}) : Promise.resolve();
};

// A link that is pointed at or touched is about to be opened.
export const preloadOnTouch = () => {
  const start = ({ target }) => {
    const link = target.closest?.("a[href]");
    if (link?.origin === window.location.origin) preloadPage(link.pathname);
  };
  ["pointerover", "touchstart", "focusin"].forEach((name) => document.addEventListener(name, start, { passive: true }));
};
