import React from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import BackIcon from "../../icons/ArrowBack";
import RefreshIcon from "../../icons/Refresh";
import { additivePath, similarAdditives } from "../../lib/additives";
import { findByNumber } from "../../lib/additiveIndex";
import { readPageData } from "../../lib/pageData";
import { additiveTitle } from "../../lib/pageMeta";
import { useAdditives } from "../../lib/useAdditives";
import usePageTitle from "../../lib/usePageTitle";
import LoadingRows from "../explore/LoadingRows";
import { IngredientsIcon } from "../icons";
import NotFound from "../layout/NotFound";
import { AdditiveCard, AdditiveDetail } from "./Additive";
import "../explore/explore.css";
import "./ingredients.css";

const AdditivePage = () => {
  const { slug } = useParams();
  const path = `/numbers/${slug}`;
  const sent = readPageData(path);
  const { additives, index, loading, error, refetch } = useAdditives({ skip: Boolean(sent) });
  const additive = sent?.additive || additives.find((item) => additivePath(item) === path);
  usePageTitle(additive ? additiveTitle(additive) : null);

  if (loading && !additive) {
    return (
      <div className="wrap place-page page-loading">
        <LoadingRows count={2} label="Loading this additive" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="wrap notice">
        <h1>This additive didn't load</h1>
        <p>Check your internet connection, then try again.</p>
        <button type="button" className="button button--primary" onClick={() => refetch()}>
          <RefreshIcon aria-hidden="true" />
          Try again
        </button>
      </div>
    );
  }
  if (!additive) {
    // "/numbers/E471" and "/numbers/e150d" are typed often enough to help.
    const meant = findByNumber(index, slug.replace(/^e-?/i, ""));
    return meant ? <Navigate to={additivePath(meant)} replace /> : <NotFound />;
  }

  return (
    <div className="wrap place-page additive-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link className="icon-link" to="/numbers#additives">
          <BackIcon aria-hidden="true" />
          All E-numbers
        </Link>
      </nav>
      <AdditiveDetail additive={additive} isPage />
      <Link className="button button--primary" to="/numbers#label">
        <IngredientsIcon aria-hidden="true" />
        Check a whole label
      </Link>
      <section className="additive-page__more">
        <h2>Similar additives</h2>
        <ul className="place-cards additive-cards">
          {(sent?.similar || similarAdditives(additives, additive)).map((item) => <AdditiveCard key={item.code} additive={item} />)}
        </ul>
      </section>
    </div>
  );
};

export default AdditivePage;
