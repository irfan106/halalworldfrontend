import React from "react";

// Our own drawings of where you can pray, on a 100 x 100 canvas.
const C = {
  ink: "#1c2b23",
  green: "#17633a",
  mid: "#4c8a66",
  leaf: "#7fb08f",
  sun: "#f3b61f",
  amber: "#e08e2b",
  clay: "#c9472f",
  brown: "#8a4b26",
  bread: "#eac489",
  cream: "#fff6e0",
  white: "#fff",
  sea: "#2f7d86",
  seaDark: "#1f5f68",
};

const windows = (xs, ys, fill, width = 8, height = 8) =>
  ys.flatMap((y) => xs.map((x) => <rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} rx="1.5" fill={fill} />));

const ART = {
  mosque: (
    <>
      <path d="M8 34h12v54H8ZM80 34h12v54H80Z" fill={C.cream} />
      <path d="M6 36 14 14l8 22ZM78 36l8-22 8 22Z" fill={C.green} />
      <path d="M22 56h56v32H22Z" fill={C.cream} />
      <path d="M24 57q0-22 26-32 26 10 26 32Z" fill={C.green} />
      <path d="M48.6 14h2.8v14h-2.8Z" fill={C.sun} />
      <circle cx="50" cy="13" r="4.5" fill={C.sun} />
      <path d="M41 88V74q0-6 9-11 9 5 9 11v14Z" fill={C.seaDark} />
      <path d="M28 82V72q0-3 4-5 4 2 4 5v10ZM64 82V72q0-3 4-5 4 2 4 5v10Z" fill={C.bread} />
    </>
  ),
  hospital: (
    <>
      <path d="M12 44h76v44H12Z" fill={C.white} />
      <path d="M30 18h40v70H30Z" fill={C.cream} />
      <path d="M45 26h10v8h8v10h-8v8H45v-8h-8V34h8Z" fill={C.clay} />
      {windows([17, 75], [52, 66], C.sea)}
      <path d="M42 66h16v22H42Z" fill={C.seaDark} />
    </>
  ),
  airport: (
    <>
      <path d="M50 8q8 8 8 22v44q0 10-8 18-8-8-8-18V30q0-14 8-22Z" fill={C.white} />
      <path d="M58 38 94 60v10l-36-10ZM42 38 6 60v10l36-10Z" fill={C.sea} />
      <path d="m56 74 16 10v7l-22-5-22 5v-7l16-10Z" fill={C.clay} />
      <path d="M44 24q6-5 12 0v5q-6-4-12 0Z" fill={C.ink} />
    </>
  ),
  hotel: (
    <>
      <path d="M8 26h8v60H8Z" fill={C.brown} />
      <path d="M12 58h80v18H12Z" fill={C.cream} />
      <path d="M40 48h42q10 0 10 12v8H40Z" fill={C.clay} />
      <rect x="18" y="46" width="20" height="13" rx="6" fill={C.white} />
      <path d="M12 74h80v12h-8v-5H16v5h-4Z" fill={C.brown} />
      <path d="M70 12a14 14 0 1 0 12 22 12 12 0 1 1-12-22Z" fill={C.sun} />
    </>
  ),
  shop: (
    <>
      <path d="M36 36q0-22 14-22t14 22" fill="none" stroke={C.brown} strokeWidth="5" />
      <path d="M20 34h60l6 54H14Z" fill={C.amber} />
      <path d="M20 34h60l1.6 14H18.4Z" fill={C.sun} />
      <path d="M50 56q16 8 16 32H34q0-24 16-32Z" fill={C.cream} />
    </>
  ),
  university: (
    <>
      <path d="M26 50h48v22q-24 16-48 0Z" fill={C.seaDark} />
      <path d="M50 22 96 44 50 66 4 44Z" fill={C.green} />
      <path d="M50 44 82 52v20" fill="none" stroke={C.sun} strokeWidth="4" strokeLinecap="round" />
      <path d="M78 70h8l3 16H75Z" fill={C.sun} />
    </>
  ),
  restaurant: (
    <>
      <circle cx="50" cy="52" r="30" fill={C.white} />
      <circle cx="50" cy="52" r="20" fill={C.bread} />
      <path d="M8 20v18q0 6 5 7v41M18 20v18q0 6-5 7M13 20v20" fill="none" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      <path d="M87 86V20q-10 8-8 34h8" fill={C.ink} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    </>
  ),
  sight: (
    <>
      <path d="M6 82 36 34l18 26 12-14 28 36Z" fill={C.mid} />
      <path d="m36 34 10 15-8 5-6-5-6 2Z" fill={C.white} />
      <circle cx="74" cy="26" r="10" fill={C.sun} />
      <path d="M4 80h92v8H4Z" fill={C.green} />
    </>
  ),
  other: (
    <>
      <path d="M22 12h56v76H22Z" fill={C.clay} />
      <path d="M28 18h44v64H28Z" fill={C.cream} />
      <path d="M34 82V48q0-10 16-20 16 10 16 20v34Z" fill={C.green} />
      <path d="M50 42v10M50 58v3" stroke={C.sun} strokeWidth="4" strokeLinecap="round" />
      <path d="M26 88v6M34 88v6M42 88v6M50 88v6M58 88v6M66 88v6M74 88v6" stroke={C.clay} strokeWidth="2.5" />
    </>
  ),
};

const BACKDROPS = {
  mosque: "#cfe6ea",
  hospital: "#dcebe2",
  airport: "#fbe9b7",
  hotel: "#cfe0da",
  shop: "#f6d9cd",
  university: "#fbe3bd",
  restaurant: "#cfe6ea",
  sight: "#cfe6ea",
  other: "#fbe9b7",
};

export const prayerBackdrop = (kind) => BACKDROPS[kind];

const PrayerArt = ({ kind, ...props }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true" {...props}>{ART[kind]}</svg>
);

export default PrayerArt;
