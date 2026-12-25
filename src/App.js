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
import Home from "./components/home/Home";
import ExplorePage from "./components/explore/ExplorePage";
import IngredientsPage from "./components/ingredients/IngredientsPage";
import SavedPage from "./components/saved/SavedPage";
import About from "./components/about/About";
import { Contact } from "./components/contact";
import PlacePage from "./components/place/PlacePage";
import LoadingRows from "./components/explore/LoadingRows";
import "./components/explore/explore.css";

// Pages that most visits don't open are loaded when they're needed.
const ComparePage = lazy(() => import("./components/saved/ComparePage"));
const ShopsPage = lazy(() => import("./components/shops/ShopsPage"));
const TripPage = lazy(() => import("./components/trip/TripPage"));
const RoutePlanner = lazy(() => import("./components/trip/RoutePlanner"));
const GuidePage = lazy(() => import("./components/trip/GuidePage"));
const RamadanPage = lazy(() => import("./components/trip/RamadanPage"));
const AirportsPage = lazy(() => import("./components/trip/AirportsPage"));
const StoreGuidePage = lazy(() => import("./components/trip/StoreGuidePage"));

// Start each new page at the top, with focus moved there for screen readers.
const Main = ({ children }) => {
  const { pathname } = useLocation();
  const main = useRef(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <main id="main" ref={main} tabIndex={-1}>
      {children}
    </main>
  );
};

const App = () => (
  <ThemeProvider theme={theme}>
    <Router>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <Main>
        <Suspense fallback={<div className="wrap place-page"><LoadingRows count={3} label="Loading page" /></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/restaurants" element={<Navigate to="/restaurants/jp" replace />} />
          <Route path="/restaurants/:countryId" element={<ExplorePage type="restaurants" />} />
          <Route path="/restaurants/:countryId/:placeId" element={<PlacePage type="restaurants" />} />
          <Route path="/mosques" element={<Navigate to="/mosques/jp" replace />} />
          <Route path="/mosques/:countryId" element={<ExplorePage type="mosques" />} />
          <Route path="/mosques/:countryId/:placeId" element={<PlacePage type="mosques" />} />
          <Route path="/shops" element={<Navigate to="/shops/jp" replace />} />
          <Route path="/shops/:countryId" element={<ShopsPage />} />
          <Route path="/trip" element={<TripPage />} />
          <Route path="/trip/route" element={<RoutePlanner />} />
          <Route path="/trip/guides/:cityId" element={<GuidePage />} />
          <Route path="/trip/ramadan" element={<RamadanPage />} />
          <Route path="/trip/airports" element={<AirportsPage />} />
          <Route path="/trip/convenience-stores" element={<StoreGuidePage />} />
          <Route path="/numbers" element={<IngredientsPage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="/saved/compare" element={<ComparePage />} />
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
