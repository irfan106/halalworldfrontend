import React from "react";
import ReactDOM from "react-dom/client";
import "./styles";
import App from "./App";
import { keepForOffline } from "./lib/offline";
import { keepLanguage, LANGUAGE } from "./lib/i18n";
import { listenForInstall } from "./lib/install";
import { preloadOnTouch, preloadPage } from "./pages";

document.documentElement.lang = LANGUAGE.code;
document.documentElement.dir = LANGUAGE.isRightToLeft ? "rtl" : "ltr";

const root = ReactDOM.createRoot(document.getElementById("root"));
const start = () => root.render(<App />);
// The page already shows its text. The app takes over once it can draw the same page.
preloadPage(window.location.pathname).then(start);
preloadOnTouch();

listenForInstall();
keepForOffline();
// Without internet, the words from last time stay.
keepLanguage().catch(() => {});
