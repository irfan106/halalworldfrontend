import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import RefreshIcon from "@mui/icons-material/Refresh";
import { PAGES } from "../../lib/pageMeta";
import { useAdditives } from "../../lib/useAdditives";
import usePageTitle from "../../lib/usePageTitle";
import { LANGUAGES_READ } from "../../lib/labelWords";
import LabelChecker from "./LabelChecker";
import RecentChecks from "./RecentChecks";
import AdditiveList from "./AdditiveList";
import "./ingredients.css";

const IngredientsPage = () => {
  usePageTitle(PAGES["/numbers"].title);
  const location = useLocation();
  const opened = location.state?.check;
  const [text, setText] = useState(opened?.ingredients || location.state?.label || "");
  // Where the text came from: {kind, check, photo} for a label, {kind, text} for a message.
  const [source, setSource] = useState(opened ? { kind: opened.kind, check: opened, isReopened: true } : null);
  const { additives, index, loading, error, refetch } = useAdditives();

  const reopen = (check) => {
    setSource({ kind: check.kind, check, isReopened: true });
    setText(check.ingredients);
    document.getElementById("label")?.scrollIntoView();
  };

  return (
    <>
      <div className="checker">
        <div className="wrap">
          <h1>Halal ingredient checker</h1>
          <p className="checker__lead">
            Scan a barcode, photograph the ingredients or paste them. We look for E-numbers, additives,
            meat, gelatin and alcohol in {LANGUAGES_READ}.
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
            <>
              <LabelChecker
                text={text}
                onChange={setText}
                source={source}
                onSource={setSource}
                index={index}
                loading={loading}
              />
              <RecentChecks index={index} loading={loading} openId={source?.check?.id} onOpen={reopen} />
            </>
          )}
        </div>
      </div>
      {!error && <AdditiveList additives={additives} loading={loading} />}
    </>
  );
};

export default IngredientsPage;
