import React from "react";
import { t } from "../../lib/i18n";

// Same shape as a real row, so the page doesn't jump when places arrive.
const LoadingRows = ({ count = 6, label = t("Loading places") }) => (
  <div role="status">
    <span className="visually-hidden">{label}</span>
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className="place-row loading-row" aria-hidden="true">
        <div className="place-row__text">
          <span className="loading-row__name" style={{ width: `${44 - (index % 3) * 8}%` }} />
          <span style={{ width: `${66 - (index % 2) * 14}%` }} />
          <div>
            <span style={{ width: 104 }} />
            <span style={{ width: 72 }} />
            <span style={{ width: 88 }} />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export default LoadingRows;
