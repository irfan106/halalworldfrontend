import React from "react";

const C = { night: "#0f4728", green: "#17633a", mid: "#4c8a66", sun: "#f3b61f", amber: "#e08e2b", clay: "#c9472f", cream: "#fff6e0", sea: "#2f7d86" };

const Lantern = ({ x, drop, scale = 1, glass }) => (
  <g transform={`translate(${x} 0)`}>
    <path d={`M-1 0h2v${drop}h-2Z`} fill={C.cream} />
    <g transform={`translate(0 ${drop}) scale(${scale})`}>
      <path d="M-5 0a5 5 0 0 1 10 0v6H-5Z" fill={C.amber} />
      <path d="M-20 24Q-14 6 0 4 14 6 20 24Z" fill={C.amber} />
      <path d="M-20 24h40l-7 44h-26Z" fill={glass} />
      <path d="M-20 24h40l-1 5h-38ZM-14 63h28l-1 5h-26Z" fill={C.amber} />
      <path d="M0 32q9 9 7 26H-7Q-9 41 0 32Z" fill={C.cream} />
      <path d="M-17 68h34v7h-34Z" fill={C.amber} />
    </g>
  </g>
);

const Minaret = ({ x }) => (
  <g transform={`translate(${x} 0)`} fill={C.mid}>
    <path d="M-9 154h18v146H-9ZM-14 176h28v8h-28ZM-9 154Q-8 138 0 126 8 138 9 154Z" />
    <path d="M-3 194h6v16h-6Z" fill={C.sun} />
  </g>
);

// The night the crescent is seen: a lit mosque under hanging lanterns.
const RamadanScene = () => (
  <svg className="country-scene ramadan-scene" viewBox="0 0 520 300" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path d="M392 34a46 46 0 1 0 44 74 40 40 0 1 1-44-74Z" fill={C.sun} />
    {[[40, 118], [128, 40], [214, 96], [300, 38], [462, 40], [446, 178]].map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r="2.5" fill={C.cream} />
    ))}
    <path d="M0 300q120-44 280-26t240-8v34Z" fill={C.night} />
    <Minaret x={128} />
    <Minaret x={372} />
    <path d="M176 220q0-52 74-86 74 34 74 86Z" fill={C.green} />
    <path d="M248 112h4v24h-4Z" fill={C.sun} />
    <path d="M150 218h200v82H150Z" fill={C.mid} />
    <path d="M150 218h200v8H150Z" fill={C.cream} />
    {[180, 320].map((x) => (
      <path key={x} d={`M${x - 11} 300v-34q0-12 11-20 11 8 11 20v34Z`} fill={C.sun} />
    ))}
    <path d="M230 300v-40q0-14 20-26 20 12 20 26v40Z" fill={C.sun} />
    <Lantern x={72} drop={52} glass={C.clay} />
    <Lantern x={186} drop={18} scale={0.72} glass={C.sea} />
    <Lantern x={490} drop={92} scale={0.82} glass={C.clay} />
  </svg>
);

export default RamadanScene;
