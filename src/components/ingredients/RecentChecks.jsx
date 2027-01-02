import React, { useState } from "react";
import { listFindings, scanLabel, summarise } from "../../lib/labelScan";
import { checkName, clearChecks, useChecks } from "../../lib/checks";
import ProductPicture from "./ProductPicture";

const FIRST = 4;

const RecentChecks = ({ index, loading, openId, onOpen }) => {
  const checks = useChecks();
  const [showsAll, setShowsAll] = useState(false);
  if (checks.length === 0 || loading) return null;

  return (
    <section className="recent-checks" aria-labelledby="recent-checks-title">
      <div className="recent-checks__top">
        <h2 id="recent-checks-title">Checked before</h2>
        <button type="button" className="text-button" onClick={clearChecks}>
          Clear these
        </button>
      </div>
      <ul>
        {(showsAll ? checks : checks.slice(0, FIRST)).map((check) => {
          const result = scanLabel(check.ingredients, index);
          const [tone, headline] = summarise(listFindings(result), result);
          return (
            <li key={check.id}>
              <button
                type="button"
                className={`packet--${tone}`}
                aria-current={check.id === openId ? "true" : undefined}
                onClick={() => onOpen(check)}
              >
                <ProductPicture check={check} />
                <span>
                  <strong>{checkName(check)}</strong>
                  <small>{check.brand || check.ingredients}</small>
                  <em>{headline}</em>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {checks.length > FIRST && !showsAll && (
        <button type="button" className="button" onClick={() => setShowsAll(true)}>
          Show all {checks.length}
        </button>
      )}
    </section>
  );
};

export default RecentChecks;
