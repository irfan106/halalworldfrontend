import React from "react";

const C = {
  deep: "#0f4728", green: "#17633a", mid: "#4c8a66", sun: "#f3b61f", amber: "#e08e2b", clay: "#c9472f", brown: "#8a4b26",
  cream: "#fff6e0", sea: "#2f7d86", seaDark: "#1f5f68", ink: "#1c2b23", pink: "#eea394", pinkDark: "#d97f6f",
};

const Strike = () => (
  <g fill="none" strokeLinecap="round">
    <path d="M22 98 98 22" stroke="#fff" strokeWidth="15" />
    <path d="M22 98 98 22" stroke={C.clay} strokeWidth="8" />
  </g>
);

const RULES = {
  // A certificate with its seal and ribbons
  certified: [
    "#fbe9b7",
    <>
      <path d="M24 26h72v58H24Z" fill="#fff" />
      <path d="M30 32h60v46H30Z" fill="none" stroke={C.sun} strokeWidth="3" />
      <path d="M40 44h40M46 54h28" stroke={C.mid} strokeWidth="5" strokeLinecap="round" />
      <path d="m50 80-7 26 17-8 17 8-7-26Z" fill={C.clay} />
      <path d="m60 58 6 5 8-1 2 8 7 4-3 8 3 7-7 4-2 8-8-1-6 5-6-5-8 1-2-8-7-4 3-7-3-8 7-4 2-8 8 1Z" fill={C.green} />
      <path d="m51 82 7 7 12-13" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>,
  ],
  pork: [
    "#f6d9cd",
    <>
      <path d="M30 28q16 0 22 12l-14 14ZM90 28q-16 0-22 12l14 14Z" fill={C.pinkDark} />
      <circle cx="60" cy="64" r="33" fill={C.pink} />
      <ellipse cx="60" cy="73" rx="16" ry="11" fill={C.pinkDark} />
      <path d="M54 73h.1M66 73h.1" stroke={C.brown} strokeWidth="6" strokeLinecap="round" />
      <path d="M46 56h.1M74 56h.1" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
      <Strike />
    </>,
  ],
  alcohol: [
    "#cfe6ea",
    <>
      <path d="M36 22h16v20q12 7 12 22v36H24V64q0-15 12-22Z" fill={C.green} />
      <path d="M24 66h40v22H24Z" fill={C.cream} />
      <path d="M72 50h28q0 24-11 28v14h8v8H75v-8h8V78q-11-4-11-28Z" fill={C.cream} />
      <path d="M74 60h24q-2 14-12 14t-12-14Z" fill={C.clay} />
      <Strike />
    </>,
  ],
  // An arch over a prayer mat
  prayerRoom: [
    "#dcebe2",
    <>
      <path d="M26 100V56q0-20 34-36 34 16 34 36v44Z" fill={C.seaDark} />
      <path d="M36 100V60q0-15 24-27 24 12 24 27v40Z" fill={C.cream} />
      <path d="M46 62h28v38H46Z" fill={C.clay} />
      <path d="M51 100V80q0-7 9-12 9 5 9 12v20Z" fill={C.sun} />
      <path d="M18 98h84v7H18Z" fill={C.mid} />
    </>,
  ],
  // A menu with a crescent on its cover
  muslimMenu: [
    "#fbe3bd",
    <>
      <path d="M30 22h50q8 0 8 8v70H38q-8 0-8-8Z" fill={C.green} />
      <path d="M38 88h50v12H38q-6 0-6-6t6-6Z" fill={C.cream} />
      <path d="M66 38a16 16 0 1 0 9 25 13 13 0 1 1-9-25Z" fill={C.sun} />
      <path d="M96 40v60M91 40v14q0 6 5 6t5-6V40" fill="none" stroke={C.brown} strokeWidth="4" strokeLinecap="round" />
    </>,
  ],
};

const RuleArt = ({ rule }) => {
  const [backdrop, drawing] = RULES[rule];
  return (
    <svg className="rule-art" viewBox="0 0 120 120" style={{ background: backdrop }} aria-hidden="true">
      {drawing}
    </svg>
  );
};

export default RuleArt;
