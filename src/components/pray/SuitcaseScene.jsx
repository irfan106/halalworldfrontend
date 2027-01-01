import React from "react";

const C = { deep: "#0f4728", green: "#17633a", mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", clay: "#c9472f", cream: "#fff6e0", sea: "#2f7d86", seaDark: "#1f5f68" };

// A prayer mat and a suitcase under a window with a plane outside.
const SuitcaseScene = () => (
  <svg className="country-scene" viewBox="0 0 480 200" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path d="M150 200V92q0-50 58-84 58 34 58 84v108Z" fill={C.cream} />
    <path d="M164 200V94q0-42 44-69 44 27 44 69v106Z" fill={C.sea} />
    <circle cx="230" cy="74" r="12" fill={C.sun} />
    <path d="M176 120l52-16q8-2 9 2t-6 7l-16 6-12 24-8 2 4-22-16 5-6 8-6 1 3-13Z" fill="#fff" />
    <path d="M164 178q44-20 88-6v28h-88Z" fill={C.mid} />
    <path d="M0 190h480v10H0Z" fill={C.deep} />
    <path d="M40 190 62 132h62l22 58Z" fill={C.clay} />
    <path d="M52 186l18-48h46l18 48Z" fill={C.cream} />
    <path d="M62 184l9-26q3-10 22-16 19 6 22 16l9 26Z" fill={C.green} />
    <path d="M320 92V68q0-10 10-10h44q10 0 10 10v24h-10V68h-44v24Z" fill={C.seaDark} />
    <rect x="284" y="90" width="136" height="94" rx="14" fill={C.green} />
    <path d="M304 90h12v94h-12ZM388 90h12v94h-12Z" fill={C.deep} />
    <path d="M358 118a20 20 0 1 0 8 30 17 17 0 1 1-8-30Z" fill={C.sun} />
    <circle cx="308" cy="188" r="6" fill={C.seaDark} />
    <circle cx="396" cy="188" r="6" fill={C.seaDark} />
  </svg>
);

export default SuitcaseScene;
