import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import RefreshIcon from "@mui/icons-material/Refresh";
import { PAGES } from "../../lib/pageMeta";
import { useAdditives } from "../../lib/useAdditives";
import usePageTitle from "../../lib/usePageTitle";
import LabelChecker from "./LabelChecker";
import AdditiveList from "./AdditiveList";
import "./ingredients.css";

const IngredientsPage = () => {
  usePageTitle(PAGES["/numbers"].title);
  const location = useLocation();
  const [text, setText] = useState(location.state?.label || "");
  const { additives, index, loading, error, refetch } = useAdditives();

  return (
    <>
      <div className="checker">
        <div className="wrap">
          <h1>Ingredient checker</h1>
          <p className="checker__lead">
            Scan a packet, photograph its ingredients or paste them. We look for E-numbers, additives,
            meat, gelatin and alcohol in English, Japanese, Korean and French.
          </p>
          {error ? (
            <div className="notice">
              <h2>The additive list didn't load</h2>
              <p>Check your internet connection, then try again.</p>
              <button type="button" className="button button--primary" onClick={() => refetch()}>
                <RefreshIcon aria-hidden="true" />
                Try again
              </button>
            </div>
          ) : (
            <LabelChecker text={text} onChange={setText} index={index} loading={loading} />
          )}
        </div>
      </div>
      {!error && <AdditiveList additives={additives} loading={loading} />}
    </>
  );
};

export default IngredientsPage;
