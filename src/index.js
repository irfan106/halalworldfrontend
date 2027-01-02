import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import "./motion.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { API_URL } from "./lib/api";
import { keepForOffline } from "./lib/offline";
import { keepLanguage, LANGUAGE } from "./lib/i18n";
import { listenForInstall } from "./lib/install";
import { ApolloClient, InMemoryCache, ApolloProvider } from "@apollo/client";

document.documentElement.lang = LANGUAGE.code;
document.documentElement.dir = LANGUAGE.isRightToLeft ? "rtl" : "ltr";

const client = new ApolloClient({
  uri: API_URL,
  cache: new InMemoryCache(),
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <ApolloProvider client={client}>
    <App />
  </ApolloProvider>
);

listenForInstall();
keepForOffline();
// Without internet, the words from last time stay.
keepLanguage().catch(() => {});

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
