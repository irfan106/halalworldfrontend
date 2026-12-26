import React from "react";

const C = { deep: "#0f4728", green: "#17633a", mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", clay: "#c9472f", cream: "#fff6e0", sea: "#2f7d86" };

// An open passport with our stamp on its page and a boarding pass behind it.
const PassportScene = () => (
  <svg className="country-scene passport-scene" viewBox="0 0 480 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path d="M0 260q130-46 260-26t220-8v34Z" fill={C.soft} />
    <g transform="rotate(9 350 120)">
      <path d="M262 34h152q10 0 10 10v56H262Z" fill="#fff" />
      <path d="M262 34h152q10 0 10 10v12H262Z" fill={C.clay} />
      <path d="M384 68h26M384 80h18" stroke={C.soft} strokeWidth="6" strokeLinecap="round" />
    </g>
    <path d="M84 72q0-12 12-12h308q12 0 12 12v178H84Z" fill={C.green} />
    <path d="M94 74q78-14 156 4v164q-78-16-156-4Z" fill={C.cream} />
    <path d="M406 74q-78-14-156 4v164q78-16 156-4Z" fill="#fff" />
    <path d="M250 78v164" stroke="#e3d3a6" strokeWidth="3" />
    <path d="M112 98h48v58h-48Z" fill="#cfe6ea" />
    <circle cx="136" cy="118" r="10" fill={C.mid} />
    <path d="M118 156q0-22 18-22t18 22Z" fill={C.mid} />
    <path d="M174 104h54M174 122h40M174 140h50M112 178h116M112 196h88" stroke="#e3d3a6" strokeWidth="7" strokeLinecap="round" />
    <image href="/stamp.svg" x="264" y="90" width="128" height="128" />
  </svg>
);

export default PassportScene;
