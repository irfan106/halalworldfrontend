import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useShopping } from "../../lib/checks";
import { useSavedPlaces } from "../../lib/savedPlaces";
import { countPlaces, usePlan } from "../../lib/tripPlan";
import SuitcaseScene from "./SuitcaseScene";
import "../explore/explore.css";
import "./saved.css";

const SavedHead = ({ title, children }) => {
  const { pathname } = useLocation();
  const tabs = [
    ["/saved", "Places", useSavedPlaces().length],
    ["/saved/trip-plan", "Trip plan", countPlaces(usePlan())],
    ["/saved/shopping-list", "Shopping list", useShopping().length],
  ];
  return (
    <header className="explore-head explore-head--page">
      <div className="wrap">
        <div className="explore-head__top">
          <h1>{title}</h1>
          {children}
          <nav className="pills" aria-label="What you saved">
            {tabs.map(([to, name, count]) => (
              <Link key={to} to={to} aria-current={pathname.replace(/\/$/, "") === to ? "page" : undefined}>
                {name}
                {count > 0 && ` (${count})`}
              </Link>
            ))}
          </nav>
        </div>
        <SuitcaseScene />
      </div>
    </header>
  );
};

export default SavedHead;
