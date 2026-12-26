import React from "react";

const C = { deep: "#0f4728", green: "#17633a", mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", amber: "#e08e2b", clay: "#c9472f", cream: "#fff6e0", sea: "#2f7d86", seaDark: "#1f5f68", brown: "#8a4b26" };

// An open suitcase, packed with places to eat and pray.
const SuitcaseScene = () => (
  <svg className="country-scene" viewBox="0 0 480 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path d="M0 260q130-46 260-26t220-8v34Z" fill={C.soft} />
    {/* The lid */}
    <path d="M102 58q0-18 18-18h240q18 0 18 18v108H102Z" fill={C.clay} />
    <path d="M116 66q0-12 12-12h224q12 0 12 12v100H116Z" fill={C.cream} />
    <path d="M116 112h248v12H116Z" fill={C.amber} />
    <path d="M232 104h16v28h-16Z" fill={C.brown} />
    {/* What's packed */}
    <path d="M136 176v-54l15-20 15 20v54Z" fill={C.cream} />
    <path d="m134 124 17-26 17 26Z" fill={C.green} />
    <path d="M160 176v-20q0-26 34-38 34 12 34 38v20Z" fill={C.green} />
    <path d="M192 104h4v16h-4Z" fill={C.sun} />
    <circle cx="194" cy="103" r="5" fill={C.sun} />
    <path d="M244 90h62v86h-62Z" fill={C.seaDark} />
    <path d="M286 90h13v40l-6.5-6-6.5 6Z" fill={C.sun} />
    <path d="M254 142h42v6h-42ZM254 154h28v6h-28Z" fill="#7fb3ba" />
    <circle cx="330" cy="152" r="30" fill="#fff" />
    <circle cx="330" cy="152" r="22" fill={C.amber} />
    <path d="M314 148q8-8 16 0t16 0M314 157q8-8 16 0t16 0" fill="none" stroke={C.cream} strokeWidth="4" strokeLinecap="round" />
    {/* The case in front */}
    <path d="M92 166h296v68q0 18-18 18H110q-18 0-18-18Z" fill={C.clay} />
    <path d="M92 166h296v14H92Z" fill="#a93822" />
    <path d="M130 166h20v86h-20ZM330 166h20v86h-20Z" fill={C.brown} />
    <path d="M214 196h52v20q0 6-6 6h-40q-6 0-6-6Z" fill="none" stroke={C.brown} strokeWidth="8" />
    <path d="M110 252h26v8h-26ZM344 252h26v8h-26Z" fill={C.deep} />
  </svg>
);

export default SuitcaseScene;
