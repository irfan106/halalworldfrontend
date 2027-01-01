import React from "react";

const C = { deep: "#0f4728", green: "#17633a", mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", amber: "#e08e2b", clay: "#c9472f", cream: "#fff6e0", sky: "#bfe0e6", sea: "#2f7d86", seaDark: "#1f5f68", ink: "#1c2b23" };

const APPS = [[C.sky, 0, 0], [C.amber, 1, 0], [C.soft, 2, 0], [C.clay, 0, 1], [C.soft, 2, 1], [C.cream, 0, 2], [C.sky, 1, 2], [C.amber, 2, 2]];

// A phone's home screen, with Halal World in the middle of it.
const PhoneScene = () => (
  <svg className="country-scene" viewBox="0 0 480 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path d="M0 260q130-46 260-26t220-8v34Z" fill={C.soft} />
    <path d="M60 150q36-50 84-30t66-18v132H60ZM300 140q50-40 90-16t54 22v90H300Z" fill={C.mid} opacity=".5" />
    <rect x="162" y="18" width="156" height="262" rx="28" fill={C.ink} />
    <rect x="172" y="28" width="136" height="242" rx="20" fill={C.seaDark} />
    <path d="M172 190q40-34 76-14t60-12v106H172Z" fill={C.sea} />
    <rect x="218" y="34" width="44" height="9" rx="4.500" fill={C.ink} />
    {APPS.map(([fill, column, line]) => (
      <rect key={`${column}-${line}`} x={184 + column * 40} y={58 + line * 46} width="32" height="32" rx="9" fill={fill} />
    ))}
    <rect x="212" y="92" width="56" height="56" rx="16" fill="#fff" />
    <path d="M240 103a18 18 0 1 0 14.500 28.600 14.500 14.500 0 0 1-14.500-28.600Z" fill={C.green} />
    <circle cx="252" cy="113" r="4.500" fill={C.sun} />
    <path d="M86 92h54q12 0 12 12v24q0 12-12 12v14l-16-14H86q-12 0-12-12v-24q0-12 12-12Z" fill={C.clay} />
    <path d="m96 116 11 11 22-23" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M344 88q-6-22 16-26 6-18 26-16 18 0 22 16 20 0 20 18 0 16-18 16h-52q-14 0-14-8Z" fill={C.cream} />
    <path d="M336 104 424 42" stroke={C.clay} strokeWidth="7" strokeLinecap="round" />
  </svg>
);

export default PhoneScene;
