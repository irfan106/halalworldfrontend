import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import "./motion.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { ApolloClient, InMemoryCache, ApolloProvider } from "@apollo/client";

// Uses the live backend unless REACT_APP_API_URL is set
// (for example in .env.development.local, to use the local backend)
const client = new ApolloClient({
  uri:
    process.env.REACT_APP_API_URL ||
    "https://us-central1-halal-world-dc9dd.cloudfunctions.net/api/api-graph",
  cache: new InMemoryCache(),
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <ApolloProvider client={client}>
    <App />
  </ApolloProvider>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
