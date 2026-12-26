import React from "react";

// Our own drawings of what each block of E-numbers does, on a 100 x 100 canvas.
const C = {
  deep: "#0f4728",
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

const drop = (x, y, scale, fill) => (
  <path d="M0-30Q22-2 22 10A22 22 0 0 1-22 10Q-22-2 0-30Z" transform={`translate(${x} ${y}) scale(${scale})`} fill={fill} />
);

const ART = {
  colours: (
    <>
      {drop(50, 34, 0.95, C.clay)}
      {drop(28, 68, 0.95, C.sun)}
      {drop(72, 68, 0.95, C.sea)}
    </>
  ),
  preservatives: (
    <>
      <path d="M26 12h48v14H26Z" fill={C.brown} />
      <rect x="18" y="24" width="64" height="66" rx="14" fill={C.white} />
      <path d="M18 44h64v32q0 14-14 14H32q-14 0-14-14Z" fill={C.leaf} />
      <path d="M36 50v28M50 48v32M64 50v28" stroke={C.green} strokeWidth="9" strokeLinecap="round" />
    </>
  ),
  acids: (
    <>
      <circle cx="50" cy="50" r="40" fill={C.sun} />
      <circle cx="50" cy="50" r="33" fill={C.cream} />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path key={angle} d="M50 45 40 25q10-7 20 0Z" transform={`rotate(${angle} 50 50)`} fill={C.sun} />
      ))}
    </>
  ),
  thickeners: (
    <>
      <path d="M12 52h76q-3 38-28 38H40Q15 90 12 52Z" fill={C.clay} />
      <path d="M18 52q8-14 20-6 10-14 22-2 14-8 22 8Z" fill={C.cream} />
      <path d="m66 8-10 22" stroke={C.brown} strokeWidth="7" strokeLinecap="round" />
      <path d="M56 28q-18 8-14 28M56 28q8 12-2 28M55 28q-6 12-5 28" fill="none" stroke={C.seaDark} strokeWidth="3" />
    </>
  ),
  salts: (
    <>
      <path d="M32 32h36l8 58H24Z" fill={C.white} />
      <path d="M27 66h46l3 24H24Z" fill={C.bread} />
      <path d="M32 32q0-22 18-22t18 22Z" fill={C.seaDark} />
      {[[42, 24], [50, 19], [58, 24]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.6" fill={C.white} />
      ))}
      <path d="M44 48h12M50 42v12" stroke={C.sea} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  flavour: (
    <>
      <path d="M10 54h80q-4 34-28 34H38Q14 88 10 54Z" fill={C.green} />
      <path d="M16 54q34-12 68 0-34 12-68 0Z" fill={C.amber} />
      <path d="M36 40q-8-9 0-17t0-15M52 38q-8-9 0-17t0-15M68 40q-8-9 0-17t0-15" fill="none" stroke={C.mid} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  sweeteners: (
    <>
      <path d="M30 50 6 34v32ZM70 50l24-16v32Z" fill={C.sun} />
      <circle cx="50" cy="50" r="27" fill={C.clay} />
      <path d="M36 30q14 18 2 42M52 24q14 24 4 52" fill="none" stroke={C.cream} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  starches: (
    <>
      <path d="M50 8q20 20 18 48T50 88Q34 84 32 56T50 8Z" fill={C.sun} />
      {[24, 38, 52, 66].map((y) => (
        <path key={y} d={`M38 ${y}h24`} stroke={C.amber} strokeWidth="5" strokeDasharray="5 4.5" strokeLinecap="round" />
      ))}
      <path d="M50 92Q18 88 18 40q26 14 32 52ZM50 92q32-4 32-52-26 14-32 52Z" fill={C.mid} />
    </>
  ),
};

const BACKDROPS = {
  colours: "#fbe9b7",
  preservatives: "#cfe6ea",
  acids: "#dcebe2",
  thickeners: "#fbe3bd",
  salts: "#cfe6ea",
  flavour: "#f6d9cd",
  sweeteners: "#dcebe2",
  starches: "#fbe3bd",
};

export const groupBackdrop = (group) => BACKDROPS[group];

const GroupArt = ({ group }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true">{ART[group]}</svg>
);

export default GroupArt;
