import React from "react";

const C = {
  deep: "#0f4728", green: "#17633a", mid: "#4c8a66", sun: "#f3b61f", amber: "#e08e2b", clay: "#c9472f", clayDark: "#9c3120",
  brown: "#8a4b26", cream: "#fff6e0", stone: "#e9e3d3", sky: "#bfe0e6", sea: "#2f7d86", seaDark: "#1f5f68", ink: "#1c2b23",
  meat: "#e58a7b", fat: "#fbe3da",
};

// A tray of food under clear film.
const Tray = ({ children }) => (
  <>
    <path d="M12 74h136l-10 56H22Z" fill={C.ink} />
    {children}
    <path d="M8 70h144v9H8Z" fill={C.seaDark} />
  </>
);

// A bag with a sealed top and bottom.
const Bag = ({ fill, seal, children }) => (
  <>
    <path d="M36 14h88l-5 12 7 48-7 44 5 12H36l5-12-7-44 7-48Z" fill={fill} />
    <path d="M36 14h88l-4 11H40ZM40 119h80l4 11H36Z" fill={seal} />
    {children}
  </>
);

const PRODUCTS = {
  // Sliced meat
  pork: (
    <Tray>
      {[30, 62, 94].map((x) => (
        <g key={x}>
          <path d={`M${x} 72q-10-34 14-42 28-2 26 22l-6 20Z`} fill={C.fat} />
          <path d={`M${x + 6} 72q-6-26 11-33 18 0 16 16l-5 17Z`} fill={C.meat} />
        </g>
      ))}
    </Tray>
  ),
  // A steamed bun, the kind sold at the till
  bun: (
    <>
      <path d="M26 118q-8-62 54-70 62 8 54 70Z" fill={C.cream} />
      <path d="M80 48q-10 18-34 26M80 48q0 20-6 30M80 48q12 18 34 26" stroke={C.stone} strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="80" cy="50" r="6" fill={C.clay} />
      <path d="M18 116h124l-6 14H24Z" fill={C.sea} />
      <path d="M52 34q-8-8 0-16M80 28q-8-8 0-16M108 34q-8-8 0-16" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
    </>
  ),
  // A tub of white fat
  lard: (
    <>
      <path d="M30 56h100l-9 74H39Z" fill={C.clay} />
      <path d="M34 88h92l-3 22H37Z" fill={C.cream} />
      <path d="M36 56q8-30 34-22 14-22 30 0 22-2 24 22Z" fill="#fff" />
      <path d="M24 52h112v11H24Z" fill={C.clayDark} />
    </>
  ),
  bacon: (
    <>
      <path d="M22 26h116v104H22Z" fill={C.seaDark} />
      <path d="M32 38h96v80H32Z" fill={C.fat} />
      {[44, 66, 88, 110].map((x) => (
        <path key={x} d={`M${x} 38q-8 20 0 40t0 40h9q-8-20 0-40t0-40Z`} fill={C.clay} />
      ))}
      <path d="M22 26h116v9H22Z" fill={C.sun} />
    </>
  ),
  // A rolled ham, cut to show the inside
  ham: (
    <>
      <path d="M48 60h72q28 4 28 35t-28 35H48Z" fill={C.clay} />
      <path d="M78 60v70M102 60v70M124 61v68" stroke={C.fat} strokeWidth="4" />
      <ellipse cx="48" cy="95" rx="34" ry="35" fill={C.fat} />
      <ellipse cx="48" cy="95" rx="28" ry="29" fill={C.meat} />
      <path d="M36 84q10-8 20 0M40 104q12 8 20-4" stroke={C.fat} strokeWidth="5" fill="none" strokeLinecap="round" />
    </>
  ),
  // A tin with a pull ring
  tin: (
    <>
      <path d="M32 44h96v80q-48 12-96 0Z" fill={C.sea} />
      <path d="M32 62h96v44H32Z" fill={C.cream} />
      <path d="M48 96q-6-22 14-24 28-4 40 8 8 14-6 18-28 6-48-2Z" fill={C.meat} />
      <ellipse cx="80" cy="44" rx="48" ry="12" fill={C.stone} />
      <ellipse cx="80" cy="42" rx="14" ry="4" fill="none" stroke={C.seaDark} strokeWidth="4" />
    </>
  ),
  // Gummy sweets
  gummies: (
    <Bag fill={C.sun} seal={C.amber}>
      <path d="M46 56h68v52H46Z" fill={C.cream} />
      {[[60, 70, C.clay], [80, 72, C.mid], [100, 70, C.amber], [68, 92, C.sea], [91, 93, C.clay]].map(([x, y, fill]) => (
        <path key={x} d={`M${x - 9} ${y + 7}v-6q0-10 9-10t9 10v6q-9 5-18 0Z`} fill={fill} />
      ))}
      <circle cx="80" cy="40" r="8" fill={C.clay} />
    </Bag>
  ),
  // A tall bottle
  alcohol: (
    <>
      <path d="M68 18h24v26q16 10 16 30v56H52V74q0-20 16-30Z" fill={C.green} />
      <path d="M52 78h56v36H52Z" fill={C.cream} />
      <path d="M66 6h28v16H66Z" fill={C.clay} />
      <circle cx="80" cy="96" r="11" fill={C.clay} />
    </>
  ),
  // Cooking wine beside a small bowl
  wine: (
    <>
      <path d="M52 30h20v20q14 8 14 26v54H38V76q0-18 14-26Z" fill={C.amber} />
      <path d="M38 80h48v32H38Z" fill={C.cream} />
      <path d="M49 14h26v18H49Z" fill={C.brown} />
      <path d="M46 92h32M46 101h22" stroke={C.brown} strokeWidth="4" />
      <path d="M94 100h52q-2 26-18 30h-16q-16-4-18-30Z" fill={C.seaDark} />
      <path d="M94 98h52v8H94Z" fill={C.sun} />
    </>
  ),
  // A chocolate bar, part unwrapped
  chocolate: (
    <>
      <path d="M46 16h68v60H46Z" fill={C.brown} />
      <path d="M46 34h68M46 54h68M69 16v60M91 16v60" stroke="#6b3818" strokeWidth="4" />
      <path d="M38 66l12 8 12-8 12 8 12-8 12 8 12-8 12 8v56H38Z" fill={C.clay} />
      <path d="M38 88h84v22H38Z" fill={C.cream} />
    </>
  ),
  // A box of biscuits
  biscuits: (
    <>
      <path d="M26 40h108v90H26Z" fill={C.sea} />
      <path d="M26 40h108v14H26Z" fill={C.seaDark} />
      {[[62, 94], [98, 94]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="23" fill={C.amber} />
          <path d={`M${x - 8} ${y - 8}h.1M${x + 8} ${y - 8}h.1M${x} ${y}h.1M${x - 8} ${y + 8}h.1M${x + 8} ${y + 8}h.1`} stroke={C.brown} strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  // Cup noodles
  noodles: (
    <>
      <path d="M34 44h92l-13 86H47Z" fill={C.cream} />
      <path d="M38 70h84l-6 38H44Z" fill={C.clay} />
      <path d="M54 88q7-9 13 0t13 0 13 0 13 0" stroke={C.sun} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M28 34h104v12H28Z" fill={C.seaDark} />
      <path d="M96 34 126 14l6 20Z" fill={C.stone} />
    </>
  ),
  // Fried chicken in a paper sleeve
  chicken: (
    <>
      <path d="M50 66q-14-40 16-48 12-10 28 2 28 6 18 46Z" fill={C.amber} />
      <path d="M62 38h.1M82 30h.1M98 44h.1M76 50h.1" stroke={C.brown} strokeWidth="7" strokeLinecap="round" />
      <path d="M36 60l15 8 14-8 15 8 15-8 14 8 15-8-9 70H45Z" fill={C.clay} />
      <circle cx="80" cy="98" r="15" fill={C.cream} />
    </>
  ),
};

const ProductArt = ({ kind }) => (
  <svg className="product-art" viewBox="0 0 160 130" aria-hidden="true">
    {PRODUCTS[kind]}
  </svg>
);

export default ProductArt;
