import React from "react";

const C = { green: "#17633a", mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", clay: "#c9472f", cream: "#fff6e0", sea: "#2f7d86", seaDark: "#1f5f68", ink: "#1c2b23" };

// A plane taking off over the terminal and its control tower.
const AirportScene = () => (
  <svg className="country-scene airport-scene" viewBox="0 0 640 300" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path d="M0 300q150-54 330-26t310-10v36Z" fill={C.soft} />
    <path d="M508 128h40l8 172h-56Z" fill={C.cream} />
    <path d="M490 84h76l-12 48h-52Z" fill={C.seaDark} />
    <path d="M497 92h62l-7 28h-48Z" fill={C.sun} />
    <path d="M514 90h4v32h-4ZM538 90h4v32h-4Z" fill={C.seaDark} />
    <path d="M482 74h92v12h-92Z" fill={C.clay} />
    <path d="M526 44h4v30h-4Z" fill={C.ink} />
    <path d="M150 238q150-74 316 0v62H150Z" fill={C.seaDark} />
    <path d="M138 240q170-88 340 0v10q-170-86-340 0Z" fill={C.clay} />
    <path d="M168 252h280v32H168Z" fill={C.cream} />
    {[196, 224, 252, 280, 308, 336, 364, 392, 420].map((x) => (
      <path key={x} d={`M${x} 252h4v32h-4Z`} fill={C.seaDark} />
    ))}
    <g className="airport-scene__plane">
      <g transform="translate(226 104) rotate(-16)">
        <path d="M-112-46h24l30 40h-36Z" fill={C.clay} />
        <path d="M-104-12Q-60-24 60-24q56 0 78 24-22 18-78 18H-70Q-104 12-104-12Z" fill="#fff" />
        <path d="M92-18q22 4 32 14H88Z" fill={C.seaDark} />
        <path d="M-14 4h52L-22 62h-26Z" fill={C.sea} />
        <path d="M-4-24h34L-8-62h-20Z" fill={C.sea} />
        {[-52, -30, -8, 14, 36, 58].map((x) => (
          <circle key={x} cx={x} cy="-9" r="4.5" fill={C.seaDark} />
        ))}
      </g>
    </g>
    <path d="M588 262a12 16 0 1 1 24 0v38h-24ZM104 268a12 16 0 1 1 24 0v32h-24Z" fill={C.green} />
    <path d="M0 296h640v4H0Z" fill={C.mid} />
  </svg>
);

export default AirportScene;
