import React from "react";

const C = { deep: "#0f4728", green: "#17633a", mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", amber: "#e08e2b", clay: "#c9472f", cream: "#fff6e0", sky: "#bfe0e6", sea: "#2f7d86", seaDark: "#1f5f68", brown: "#8a4b26", stone: "#e9e3d3" };

const STOPS = [[124, 118, C.sun], [214, 152, C.green], [292, 104, C.clay]];

// A trip folded out on the table: three stops joined by a dotted line.
const PlanScene = () => (
  <svg className="country-scene" viewBox="0 0 480 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path d="M0 260q130-46 260-26t220-8v34Z" fill={C.soft} />
    <path d="m60 84 92-22 92 22 92-22 84 22v142l-84-20-92 20-92-20-92 20Z" fill={C.cream} />
    <path d="m152 62 92 22v142l-92-20ZM336 62l84 22v142l-84-20Z" fill={C.stone} />
    <path d="M60 176q46-22 92-8v38l-92 20ZM336 168q40-30 84-24v82l-84-20Z" fill={C.sky} />
    <path d="M76 110q22-16 44-6t22 30q-26 14-50 4T76 110ZM258 160q22-18 46-8t18 32q-24 10-46 2t-18-26Z" fill={C.soft} />
    <path d="M124 128q30 44 90 32t78-48q24-14 78 16" fill="none" stroke={C.brown} strokeWidth="5" strokeLinecap="round" strokeDasharray="1 12" />
    {STOPS.map(([x, y, fill]) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <path d="M0 14q-24-28-24-46a24 24 0 0 1 48 0q0 18-24 46Z" fill={fill} />
        <circle cy="-32" r="9" fill="#fff" />
      </g>
    ))}
    <path d="M352 96h52v64h-52Z" fill="#fff" />
    <path d="M352 96h52v16h-52Z" fill={C.clay} />
    <path d="M362 90h5v12h-5ZM389 90h5v12h-5Z" fill={C.deep} />
    <path d="m364 134 10 10 18-20" fill="none" stroke={C.green} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default PlanScene;
