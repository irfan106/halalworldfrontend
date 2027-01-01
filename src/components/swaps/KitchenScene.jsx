import React from "react";

const C = { deep: "#0f4728", green: "#17633a", mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", amber: "#e08e2b", clay: "#c9472f", cream: "#fff6e0", sea: "#2f7d86", seaDark: "#1f5f68", brown: "#8a4b26" };

// A worktop with what goes in instead: juice, vinegar, broth, lemon and agar.
const KitchenScene = () => (
  <svg className="country-scene" viewBox="0 0 480 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path d="M60 232V96q0-56 56-56h268q56 0 56 56v136Z" fill={C.soft} />
    {/* Shelf */}
    <path d="M92 112h296v10H92Z" fill={C.brown} />
    <path d="M118 122h10l-5 16h-5ZM352 122h10v16h-5Z" fill={C.brown} />
    <path d="M124 76h36v36h-36Z" fill={C.cream} />
    <path d="M122 66h40v12h-40Z" fill={C.clay} />
    <path d="M132 88h20v14h-20Z" fill={C.amber} />
    <path d="M176 76h36v36h-36Z" fill={C.cream} />
    <path d="M174 66h40v12h-40Z" fill={C.green} />
    <circle cx="194" cy="95" r="8" fill={C.mid} />
    <path d="M232 80h44v32h-44Z" fill={C.sun} />
    <path d="M240 90h28v12h-28Z" fill={C.cream} />
    <path d="M300 112q-10-26 6-34 2 10 8 12 2-16 14-22 0 14 6 20 6-6 12-4-2 20-16 28Z" fill={C.green} />
    <path d="M298 98h50l-6 14h-38Z" fill={C.clay} />
    {/* Worktop */}
    <path d="M30 226h420v34H30Z" fill={C.cream} />
    <path d="M30 226h420v8H30Z" fill={C.amber} />
    {/* Juice and vinegar */}
    <path d="M98 176q0-10 8-16v-16h16v16q8 6 8 16v50H98Z" fill={C.seaDark} />
    <path d="M104 138h20v8h-20Z" fill={C.sun} />
    <path d="M98 184h32v24H98Z" fill={C.cream} />
    <path d="M142 190q0-8 6-12v-12h12v12q6 4 6 12v36h-24Z" fill={C.amber} />
    <path d="M146 160h16v7h-16Z" fill={C.deep} />
    {/* Pot of broth */}
    <path d="M200 172h112v36q0 18-18 18h-76q-18 0-18-18Z" fill={C.green} />
    <path d="M194 164h124v10H194Z" fill={C.deep} />
    <path d="M186 184h14v10h-14ZM312 184h14v10h-14Z" fill={C.deep} />
    <path d="M232 154q-8-8 0-16t0-16M256 154q-8-8 0-16t0-16M280 154q-8-8 0-16t0-16" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    {/* Lemon and a spoon of agar */}
    <circle cx="354" cy="208" r="18" fill={C.sun} />
    <circle cx="354" cy="208" r="13" fill={C.cream} />
    <path d="M354 197v22M344.500 202.500l19 11M363.500 202.500l-19 11" stroke={C.sun} strokeWidth="3" />
    <path d="M382 218h40v7h-40Z" fill={C.sea} />
    <path d="M376 212q0-6 12-6t12 6q0 12-12 12t-12-12Z" fill={C.sea} />
    <path d="M379 209q9-12 18 0Z" fill="#fff" />
  </svg>
);

export default KitchenScene;
