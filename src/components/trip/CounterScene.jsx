import React from "react";

const C = { deep: "#0f4728", green: "#17633a", mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", amber: "#e08e2b", clay: "#c9472f", clayDark: "#9c3120", cream: "#fff6e0", sea: "#2f7d86", seaDark: "#1f5f68", brown: "#8a4b26", ink: "#1c2b23" };

// A small restaurant: a question at the counter, under the shop's curtain.
const CounterScene = () => (
  <svg className="country-scene" viewBox="0 0 480 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path d="M0 260q130-46 260-26t220-8v34Z" fill={C.soft} />
    <path d="M70 52h340v208H70Z" fill={C.cream} />
    <path d="M52 34h376v20H52Z" fill={C.deep} />
    <path d="M70 54h10v206H70ZM400 54h10v206h-10Z" fill={C.brown} />
    {/* The curtain */}
    <path d="M80 60h320v7H80Z" fill={C.brown} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${84 + i * 79} 67h75v38q-37 9-75 0Z`} fill={i % 2 ? C.sea : C.seaDark} />
    ))}
    <circle cx="240" cy="86" r="12" fill={C.cream} />
    {/* The cook */}
    <path d="M300 200v-34q0-22 26-22t26 22v34Z" fill="#fff" />
    <circle cx="326" cy="128" r="18" fill="#d9a070" />
    <path d="M307 122q0-22 19-22t19 22Z" fill={C.clay} />
    <path d="M318 146h16l-8 12Z" fill={C.clay} />
    {/* A visitor in a headscarf */}
    <path d="M132 200v-26q0-24 30-24t30 24v26Z" fill={C.green} />
    <path d="M140 158q-4-46 22-46t22 46q-22 12-44 0Z" fill={C.sun} />
    <circle cx="164" cy="132" r="13" fill="#d9a070" />
    {/* The question */}
    <path d="M200 112h66q12 0 12 12v24q0 12-12 12h-48l-16 14v-14q-14 0-14-12v-24q0-12 12-12Z" fill={C.clay} />
    <path d="M222 130q0-9 10-9t10 8q0 6-10 9v4" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    <circle cx="232" cy="151" r="3.2" fill="#fff" />
    {/* The counter */}
    <path d="M60 196h360v14H60Z" fill={C.brown} />
    <path d="M72 210h336v50H72Z" fill={C.amber} />
    <path d="M72 226h336v4H72ZM72 244h336v4H72Z" fill={C.brown} opacity=".35" />
    <path d="M214 176h56q0 20-16 20h-24q-16 0-16-20Z" fill={C.clay} />
    <path d="M210 172h64v6h-64Z" fill={C.cream} />
    <path d="M232 164q-5-6 0-11M246 164q-5-6 0-11" fill="none" stroke={C.soft} strokeWidth="4" strokeLinecap="round" />
    <path d="M364 196v-24h14v24Z" fill={C.green} />
  </svg>
);

export default CounterScene;
