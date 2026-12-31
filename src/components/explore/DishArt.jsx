import React from "react";

// Our own drawings of each kind of food, seen from above on a 200 x 200 canvas.
// They stand in for a photo, so they show the kind of food, not the restaurant.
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
  seaDark: "#1f5f68",
  ink: "#1c2b23",
};

const plate = (rim, inside, inner = 74) => (
  <>
    <circle cx="100" cy="100" r="90" fill={rim} />
    <circle cx="100" cy="100" r={inner} fill={inside} />
  </>
);
const dots = (points, r, fill) => points.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={fill} />);
const egg = (x, y, scale = 1) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse rx="21" ry="17" fill={C.white} />
    <circle cx="-1" r="10" fill={C.sun} />
  </g>
);

const DISHES = {
  ramen: (
    <>
      {plate(C.clay, "#e9a84c")}
      <g fill="none" stroke={C.cream} strokeWidth="6" strokeLinecap="round">
        <path d="M46 116q26-30 54-8t54-10M44 132q30-28 58-6t50-8M54 148q24-22 48-4t42-8" />
      </g>
      <path d="m116 34 34 16-18 38-34-16Z" fill={C.deep} />
      {egg(76, 74)}
      {dots([[118, 104], [134, 96], [106, 90]], 5, C.leaf)}
      <path d="M40 92q8 6 14 0M142 128q6 6 12 0" stroke={C.green} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  sushi: (
    <>
      {plate(C.seaDark, "#2f7d86", 80)}
      {[[70, 62], [104, 92], [70, 122]].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(-24)`}>
          <rect x="-33" y="-15" width="66" height="32" rx="14" fill={C.white} />
          <rect x="-36" y="-17" width="72" height="24" rx="12" fill="#ee7f55" />
          <path d="M-20-15l8 20M-4-16l8 22M12-16l8 21" stroke="#ffc2a3" strokeWidth="4" />
        </g>
      ))}
      <circle cx="146" cy="128" r="11" fill={C.leaf} />
      <path d="M128 148q14-10 26 0-12 12-26 0Z" fill="#f6b9a6" />
    </>
  ),
  japanese: (
    <>
      {plate(C.ink, C.cream, 76)}
      <g fill={C.brown}>
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d="M-30-12q30-14 60 0 4 12-2 24-28-12-56 0-6-12-2-24Z" transform={`rotate(${i * 34 - 84} 100 100) translate(100 64)`} />
        ))}
      </g>
      {egg(100, 104, 1.15)}
      <path d="M62 138q10-16 26-10-4 18-26 10Z" fill={C.mid} />
      <path d="M112 138q14-10 26 2-14 12-26-2Z" fill={C.clay} />
      <path d="M150 6 186 118M164 4l32 110" stroke={C.clay} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  korean: (
    <>
      <path d="M6 92h26v22H6ZM168 92h26v22h-26Z" fill={C.ink} />
      <circle cx="100" cy="100" r="84" fill={C.ink} />
      <circle cx="100" cy="100" r="68" fill={C.clay} />
      <circle cx="100" cy="100" r="58" fill="#e2683f" />
      {[[72, 74, -14], [130, 84, 18], [78, 132, 10]].map(([x, y, turn]) => (
        <rect key={x} x={x - 17} y={y - 13} width="34" height="26" rx="7" fill={C.cream} transform={`rotate(${turn} ${x} ${y})`} />
      ))}
      {egg(108, 112, 0.9)}
      <path d="M96 62l18-10M128 132l16-12M54 104l14 10" stroke={C.leaf} strokeWidth="8" strokeLinecap="round" />
      {dots([[100, 82], [126, 112], [100, 146], [60, 92]], 5, C.sun)}
    </>
  ),
  indian: (
    <>
      <path d="M12 118Q-2 60 60 26q34-16 56 8 18 24-8 62-44 66-76 58-16-4-20-36Z" fill={C.bread} />
      {dots([[44, 66], [66, 48], [34, 98], [92, 46]], 7, "#cf9552")}
      <circle cx="118" cy="116" r="72" fill={C.sun} />
      <circle cx="118" cy="116" r="59" fill="#d9662b" />
      <path d="M84 122c0-34 58-42 64-8 4 26-40 32-42 8-2-16 24-16 22 0" fill="none" stroke={C.cream} strokeWidth="6" strokeLinecap="round" />
      <path d="M94 86q12-10 20 2-12 8-20-2ZM146 142q-2 14-16 12 2-14 16-12Z" fill={C.green} />
    </>
  ),
  turkish: (
    <>
      {plate(C.cream, C.white, 76)}
      {[0, 40].map((shift) => (
        <g key={shift} transform={`rotate(-38 100 100) translate(0 ${shift - 26})`}>
          <path d="M14 106h172" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
          {[C.brown, C.clay, C.brown, C.mid, C.brown].map((fill, i) => (
            <rect key={i} x={38 + i * 25} y="93" width="21" height="26" rx="7" fill={fill} />
          ))}
        </g>
      ))}
      <path d="M46 56a26 26 0 0 1 40-18Z" fill={C.sun} />
      {dots([[142, 146], [156, 132], [128, 156]], 7, C.leaf)}
    </>
  ),
  arab: (
    <>
      {plate(C.mid, "#f1dcae")}
      <path d="M100 100c-10-14 18-24 26-4 8 24-28 40-48 20-26-28 8-66 44-54" fill="none" stroke="#d5b172" strokeWidth="8" strokeLinecap="round" />
      <circle cx="100" cy="100" r="8" fill={C.amber} />
      {dots([[56, 78], [66, 136], [108, 152], [146, 122]], 15, C.brown)}
      {dots([[52, 74], [62, 132], [104, 148], [142, 118]], 4, "#b9793f")}
      <path d="M114 16l66 34-50 24Z" fill={C.bread} />
      <path d="M78 52q10-12 20 0-10 10-20 0Z" fill={C.green} />
    </>
  ),
  asian: (
    <>
      <path d="M20 72 128 10q50 34 52 118L72 190Q26 152 20 72Z" fill={C.green} />
      <path d="M36 78 164 138M76 44l-8 50M112 26l-8 86M60 156l44-44M112 166l28-40" stroke={C.mid} strokeWidth="4" />
      <circle cx="98" cy="100" r="42" fill={C.white} />
      {dots([[86, 88], [104, 82], [112, 104], [92, 110]], 3, "#e3ddcb")}
      {egg(134, 66, 0.95)}
      <path d="M50 128q14-16 32-4-6 22-32 4Z" fill={C.clay} />
      {dots([[118, 146], [134, 136], [104, 156]], 11, "#cfe3c4")}
      {dots([[56, 96], [48, 84], [62, 82]], 5, C.amber)}
    </>
  ),
  vegan: (
    <>
      {plate(C.bread, C.leaf)}
      <g fill={C.green}>
        {[0, 72, 144, 216, 288].map((angle) => (
          <path key={angle} d="M100 96q-24-28 0-60 24 32 0 60Z" transform={`rotate(${angle} 100 100)`} />
        ))}
      </g>
      <g fill={C.mid}>
        {[36, 108, 180, 252, 324].map((angle) => (
          <path key={angle} d="M100 92q-16-20 0-44 16 24 0 44Z" transform={`rotate(${angle} 100 100)`} />
        ))}
      </g>
      {dots([[72, 80], [132, 92], [98, 142]], 12, C.clay)}
      {dots([[100, 100]], 14, C.sun)}
    </>
  ),
  western: (
    <>
      {plate(C.bread, "#f7cf6a", 76)}
      <path d="M100 24v152M34 62l132 76M34 138l132-76" stroke={C.bread} strokeWidth="5" />
      {dots([[78, 60], [140, 76], [122, 142], [60, 102], [82, 148]], 13, C.clay)}
      {dots([[116, 50], [146, 116], [58, 128], [98, 112]], 6, C.ink)}
      <path d="M84 84q12-12 22 0-10 10-22 0ZM124 104q14-4 16 10-14 2-16-10Z" fill={C.green} />
    </>
  ),
  cafe: (
    <>
      {plate(C.white, "#e8efe9", 70)}
      <rect x="142" y="88" width="42" height="24" rx="12" fill={C.seaDark} />
      <circle cx="100" cy="100" r="54" fill={C.seaDark} />
      <circle cx="100" cy="100" r="45" fill={C.brown} />
      <path d="M100 128c-44-28-20-54 0-34 20-20 44 6 0 34Z" fill={C.cream} />
      <circle cx="44" cy="152" r="24" fill={C.bread} />
      {dots([[36, 146], [50, 144], [44, 160]], 4, C.brown)}
    </>
  ),
  other: (
    <>
      {plate(C.white, "#e8efe9", 60)}
      <g fill="none" stroke={C.mid} strokeWidth="7" strokeLinecap="round">
        <path d="M82 66v68M70 66v18q0 12 12 12t12-12V66M120 134V66q16 10 14 38h-14" strokeLinejoin="round" />
      </g>
    </>
  ),
};

const BACKDROPS = {
  ramen: "#fbe3bd",
  sushi: "#cfe6ea",
  japanese: "#f6d9cd",
  korean: "#fbe9b7",
  indian: "#dcebe2",
  turkish: "#cfe0d5",
  arab: "#fbe3bd",
  asian: "#fbe9b7",
  vegan: "#e6f1ea",
  western: "#cfe6ea",
  cafe: "#f6d9cd",
  other: "#dcebe2",
};

export const dishBackdrop = (food) => BACKDROPS[food] || BACKDROPS.other;

const DishArt = ({ food, turn = 0 }) => (
  <svg className="dish-art" viewBox="0 0 200 200" aria-hidden="true">
    <g transform={turn ? `rotate(${turn} 100 100)` : undefined}>{DISHES[food] || DISHES.other}</g>
  </svg>
);

export default DishArt;
