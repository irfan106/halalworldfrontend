import React from "react";

const LUNAR_MONTH = 29.53;
// The first crescent is seen about two days after the new moon.
const FIRST_SEEN = 1.9;
const LAST_SEEN = 27.6;
const R = 20;

// The moon on a given night of an Islamic month, which starts at the new
// crescent. Lit from the right while it grows, as seen from the north.
const Moon = ({ day }) => {
  const age = Math.min(FIRST_SEEN + ((day - 1) * (LAST_SEEN - FIRST_SEEN)) / 28, LAST_SEEN) / LUNAR_MONTH;
  const edge = Math.cos(2 * Math.PI * age);
  const lit = `M0 ${-R}A${R} ${R} 0 0 1 0 ${R}A${Math.abs(edge) * R} ${R} 0 0 ${edge > 0 ? 0 : 1} 0 ${-R}Z`;
  return (
    <svg className="moon" viewBox="-22 -22 44 44" aria-hidden="true">
      <circle r={R} />
      <path d={lit} transform={age > 0.5 ? "scale(-1 1)" : undefined} />
    </svg>
  );
};

export default Moon;
