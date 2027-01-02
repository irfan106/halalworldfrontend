import React, { lazy, Suspense, useEffect, useRef } from "react";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { ThemeProvider } from "@mui/material";
import theme from "./theme";
import SiteHeader from "./components/layout/SiteHeader";
import SiteFooter from "./components/layout/SiteFooter";
import NotFound from "./components/layout/NotFound";
import OfflineNote from "./components/layout/OfflineNote";
import PageBoundary from "./components/layout/PageBoundary";
import Home from "./components/home/Home";
import AdditivePage from "./components/ingredients/AdditivePage";
import IngredientsPage from "./components/ingredients/IngredientsPage";
import SavedPage from "./components/saved/SavedPage";
import About from "./components/about/About";
import { Contact } from "./components/contact";
import { ListOrPlace } from "./components/place/PlacePage";
import LoadingRows from "./components/explore/LoadingRows";
import "./components/explore/explore.css";
import { COUNTRIES } from "./lib/countries";
import { hasLanguagePages } from "./lib/languagePages";
import { SITE } from "./lib/pageMeta";
import { readJson } from "./lib/storage";
import { useVisitCount } from "./lib/visits";
import { LanguageOffer } from "./components/settings/LanguageChoice";
import { LANGUAGE, LANGUAGE_BASE, pathIn, t } from "./lib/i18n";

// Reopens the country viewed last, or Japan the first time.
const LastCountry = ({ section }) => {
  const last = readJson("halalworld.country", "");
  return <Navigate to={`/${section}/${COUNTRIES[last] ? last : "jp"}`} replace />;
};

// Pages that most visits don't open are loaded when they're needed.
const TripPlanPage = lazy(() => import("./components/saved/TripPlanPage"));
const ShoppingListPage = lazy(() => import("./components/saved/ShoppingListPage"));
const SwapsPage = lazy(() => import("./components/swaps/SwapsPage"));
const ComparePage = lazy(() => import("./components/saved/ComparePage"));
const ShopsPage = lazy(() => import("./components/shops/ShopsPage"));
const SearchPage = lazy(() => import("./components/find/SearchPage"));
const NearPage = lazy(() => import("./components/find/NearPage"));
const QiblaPage = lazy(() => import("./components/pray/QiblaPage"));
const TravelPrayersPage = lazy(() => import("./components/pray/TravelPrayersPage"));
const PrayerCalendarPage = lazy(() => import("./components/pray/PrayerCalendarPage"));
const TripPage = lazy(() => import("./components/trip/TripPage"));
const RoutePlanner = lazy(() => import("./components/trip/RoutePlanner"));
const GuidePage = lazy(() => import("./components/trip/GuidePage"));
const RamadanPage = lazy(() => import("./components/trip/RamadanPage"));
const AirportsPage = lazy(() => import("./components/trip/AirportsPage"));
const StoreGuidePage = lazy(() => import("./components/trip/StoreGuidePage"));
const QuestionsPage = lazy(() => import("./components/trip/QuestionsPage"));
const AdminPage = lazy(() => import(/* webpackChunkName: "admin" */ "./components/admin/AdminPage"));
const PhoneAppPage = lazy(() => import("./components/app/PhoneAppPage"));

// Long texts about religious rules and labels, which wait for a native speaker.
const ENGLISH_ONLY = /^\/(trip|travel-prayers|prayer-calendar|numbers|swaps|about|contact|app|admin|saved\/.+)(\/|$)/;

// Start each new page at the top, or at the part named in the link, with focus
// moved there for screen readers.
const Main = ({ children }) => {
  const { pathname, hash, state } = useLocation();
  const isInEnglish = LANGUAGE.code !== "en" && ENGLISH_ONLY.test(pathname);
  const keepScroll = Boolean(state?.keepScroll);
  const main = useRef(null);
  const firstRender = useRef(true);
  const lastPath = useRef(pathname);
  useVisitCount(LANGUAGE_BASE + pathname);

  useEffect(() => {
    const isFirst = firstRender.current;
    firstRender.current = false;
    const isSamePage = lastPath.current === pathname && !isFirst;
    lastPath.current = pathname;
    // Phones share a page by its canonical link, so keep it on the open page.
    const canonical = SITE + (hasLanguagePages(pathname) ? pathIn(LANGUAGE.code, pathname) : pathname);
    if (!isFirst) document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);
    // A choice within the page: stay where the visitor is.
    if (keepScroll && !isFirst) return undefined;
    if (!isFirst) main.current.focus({ preventScroll: true });
    if (!hash) {
      if (!isFirst) window.scrollTo(0, 0);
      return undefined;
    }

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The page may still be loading, so look for its part for a few seconds.
    let timer;
    const stopAt = Date.now() + 5000;
    const scrollToPart = () => {
      const part = document.getElementById(hash.slice(1));
      if (part) part.scrollIntoView({ behavior: isSamePage && !calm ? "smooth" : "auto" });
      else if (Date.now() < stopAt) timer = setTimeout(scrollToPart, 50);
    };
    scrollToPart();
    return () => clearTimeout(timer);
  }, [pathname, hash, keepScroll]);

  return (
    <main id="main" ref={main} tabIndex={-1} lang={isInEnglish ? "en" : undefined} dir={isInEnglish ? "ltr" : undefined}>
      {isInEnglish && (
        <p className="wrap english-note" lang={LANGUAGE.code} dir={LANGUAGE.isRightToLeft ? "rtl" : "ltr"}>
          {t("This page is only in English for now.")}
        </p>
      )}
      <PageBoundary path={pathname}>{children}</PageBoundary>
    </main>
  );
};

const App = () => (
  <ThemeProvider theme={theme}>
    <Router basename={LANGUAGE_BASE || "/"}>
      <a className="skip-link" href="#main">
        {t("Skip to content")}
      </a>
      <SiteHeader />
      <OfflineNote />
      <LanguageOffer />
      <Main>
        <Suspense fallback={<div className="wrap place-page page-loading"><LoadingRows count={3} label={t("Loading page")} /></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/restaurants" element={<LastCountry section="restaurants" />} />
          <Route path="/restaurants/:countryId/:slug?" element={<ListOrPlace type="restaurants" />} />
          <Route path="/mosques" element={<LastCountry section="mosques" />} />
          <Route path="/mosques/:countryId/:slug?" element={<ListOrPlace type="mosques" />} />
          <Route path="/shops" element={<LastCountry section="shops" />} />
          <Route path="/shops/:countryId" element={<ShopsPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/near" element={<NearPage />} />
          <Route path="/qibla" element={<QiblaPage />} />
          <Route path="/travel-prayers" element={<TravelPrayersPage />} />
          <Route path="/prayer-calendar" element={<PrayerCalendarPage />} />
          <Route path="/trip" element={<TripPage />} />
          <Route path="/trip/route" element={<RoutePlanner />} />
          <Route path="/trip/guides/:cityId" element={<GuidePage />} />
          <Route path="/trip/ramadan/:cityId?" element={<RamadanPage />} />
          <Route path="/trip/airports/:slug?" element={<AirportsPage />} />
          <Route path="/trip/convenience-stores" element={<StoreGuidePage />} />
          <Route path="/trip/questions" element={<QuestionsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/app" element={<PhoneAppPage />} />
          <Route path="/numbers" element={<IngredientsPage />} />
          <Route path="/numbers/:slug" element={<AdditivePage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="/saved/compare" element={<ComparePage />} />
          <Route path="/saved/trip-plan" element={<TripPlanPage />} />
          <Route path="/saved/shopping-list" element={<ShoppingListPage />} />
          <Route path="/swaps" element={<SwapsPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </Main>
      <SiteFooter />
    </Router>
  </ThemeProvider>
);

export default App;
