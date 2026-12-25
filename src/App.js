import React, { useEffect, useRef } from "react";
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
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/restaurants" element={<Navigate to="/restaurants/jp" replace />} />
          <Route path="/restaurants/:countryId" element={<ExplorePage type="restaurants" />} />
          <Route path="/mosques" element={<Navigate to="/mosques/jp" replace />} />
          <Route path="/mosques/:countryId" element={<ExplorePage type="mosques" />} />
          <Route path="/numbers" element={<IngredientsPage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Main>
      <SiteFooter />
    </Router>
  </ThemeProvider>
);

export default App;
