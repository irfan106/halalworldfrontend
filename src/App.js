import React, { Suspense, useEffect, useRef } from "react";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import SiteHeader from "./components/layout/SiteHeader";
import SiteFooter from "./components/layout/SiteFooter";
import NotFound from "./components/layout/NotFound";
import OfflineNote from "./components/layout/OfflineNote";
import PageBoundary from "./components/layout/PageBoundary";
import LoadingRows from "./components/explore/LoadingRows";
import { COUNTRIES } from "./lib/countries";
import { hasLanguagePages } from "./lib/languagePages";
import { SITE } from "./lib/pageMeta";
import { pageNameOf } from "./lib/pageNames";
import { readJson } from "./lib/storage";
import { useVisitCount } from "./lib/visits";
import { LanguageOffer } from "./components/settings/LanguageChoice";
import { LANGUAGE, LANGUAGE_BASE, pathIn, t } from "./lib/i18n";
import { PAGES } from "./pages";

// Reopens the country viewed last, or Japan the first time.
const LastCountry = ({ section }) => {
  const last = readJson("halalworld.country", "");
  return <Navigate to={`/${section}/${COUNTRIES[last] ? last : "jp"}`} replace />;
};

const Open = ({ page, ...props }) => {
  const Page = PAGES[page];
  return <Page {...props} />;
};

// A country and an area show a list, anything longer is one place. They share a
// route, so picking an area keeps the list and the search box as they are.
const ListOrPlace = ({ type }) => {
  const page = pageNameOf(useLocation().pathname);
  return page ? <Open key={page} page={page} type={type} /> : <NotFound />;
};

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
        <Route path="/" element={<Open page="home" />} />
        <Route path="/restaurants" element={<LastCountry section="restaurants" />} />
        <Route path="/restaurants/:countryId/:slug?" element={<ListOrPlace type="restaurants" />} />
        <Route path="/mosques" element={<LastCountry section="mosques" />} />
        <Route path="/mosques/:countryId/:slug?" element={<ListOrPlace type="mosques" />} />
        <Route path="/shops" element={<LastCountry section="shops" />} />
        <Route path="/shops/:countryId" element={<Open page="shops" />} />
        <Route path="/search" element={<Open page="search" />} />
        <Route path="/near" element={<Open page="near" />} />
        <Route path="/qibla" element={<Open page="qibla" />} />
        <Route path="/travel-prayers" element={<Open page="travel-prayers" />} />
        <Route path="/prayer-calendar" element={<Open page="prayer-calendar" />} />
        <Route path="/trip" element={<Open page="trip" />} />
        <Route path="/trip/route" element={<Open page="route" />} />
        <Route path="/trip/guides/:cityId" element={<Open page="guide" />} />
        <Route path="/trip/ramadan/:cityId?" element={<Open page="ramadan" />} />
        <Route path="/trip/airports/:slug?" element={<Open page="airports" />} />
        <Route path="/trip/convenience-stores" element={<Open page="convenience-stores" />} />
        <Route path="/trip/questions" element={<Open page="questions" />} />
        <Route path="/admin" element={<Open page="admin" />} />
        <Route path="/app" element={<Open page="app" />} />
        <Route path="/numbers" element={<Open page="numbers" />} />
        <Route path="/numbers/:slug" element={<Open page="number" />} />
        <Route path="/saved" element={<Open page="saved" />} />
        <Route path="/saved/compare" element={<Open page="compare" />} />
        <Route path="/saved/trip-plan" element={<Open page="trip-plan" />} />
        <Route path="/saved/shopping-list" element={<Open page="shopping-list" />} />
        <Route path="/swaps" element={<Open page="swaps" />} />
        <Route path="/about" element={<Open page="about" />} />
        <Route path="/contact" element={<Open page="contact" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </Main>
    <SiteFooter />
  </Router>
);

export default App;
