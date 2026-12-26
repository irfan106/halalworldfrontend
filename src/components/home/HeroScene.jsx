import React from "react";

// One landscape from Mount Fuji to the CN Tower, with a mosque in the middle.
// Drawn on a 1600 x 360 strip whose ground line is at 320.
const C = {
  deep: "#0f4728",
  green: "#17633a",
  mid: "#4c8a66",
  soft: "#a9cdb7",
  sun: "#f3b61f",
  clay: "#c9472f",
  cream: "#fff6e0",
  sea: "#2f7d86",
  seaDark: "#1f5f68",
  ink: "#1c2b23",
};

const times = (count, draw) => Array.from({ length: count }, (_, index) => draw(index));

const Fuji = () => (
  <>
    <path d="M60 320 290 100q40-22 80 0L620 320Z" fill={C.seaDark} />
    <path d="M227 160 290 100q40-22 80 0l68 60-30 20-28-22-34 32-32-32-30 26-26-28Z" fill="#fff" />
  </>
);

const Pagoda = () => (
  <>
    <path d="M187 84h6v48h-6Z" fill={C.clay} />
    {times(5, (i) => (
      <g key={i}>
        <path d="M168 0h44v24h-44Z" transform={`translate(0 ${142 + i * 36})`} fill={C.cream} />
        <path
          d={`M${160 - i * 7} ${130 + i * 36}h${60 + i * 14}l13 14H${147 - i * 7}Z`}
          fill={C.clay}
        />
      </g>
    ))}
  </>
);

const Torii = () => (
  <g transform="translate(424 262) scale(.5)">
    <path d="M-104-120q104 20 208 0l6 20q-110 18-220 0Z" fill={C.ink} />
    <path d="M-98-100q98 14 196 0v14q-98 12-196 0ZM-84-62H84v15H-84Z" fill={C.clay} />
    <path d="M-68-92h20l-4 212h-24ZM48-92h20l8 212H52Z" fill={C.clay} />
  </g>
);

const TokyoTower = () => (
  <>
    <path d="M558 56h4l6 84 16 80 34 100h-26l-14-44h-36l-14 44h-26l34-100 16-80Z" fill={C.clay} />
    <path d="M551 146h18l3 18h-24ZM532 232h56l5 14h-66Z" fill={C.cream} />
  </>
);

const minaret = (x) => (
  <g key={x} transform={`translate(${x} 0)`}>
    <path d="M-7 136H7v184H-7Z" fill={C.cream} />
    <path d="M-9 136 0 92l9 44ZM-12 178h24v7h-24ZM-12 232h24v7h-24Z" fill={C.green} />
  </g>
);

const Mosque = () => (
  <>
    {[684, 916].map(minaret)}
    <path d="M708 250h184v70H708ZM742 218h116v32H742Z" fill={C.cream} />
    <path d="M740 220a60 60 0 0 1 120 0ZM708 252a22 22 0 0 1 44 0ZM848 252a22 22 0 0 1 44 0Z" fill={C.green} />
    <path d="M798.5 162v-22h3v22Z" fill={C.ink} />
    <path d="M806 126a9 9 0 1 0 0 14 7.5 7.5 0 1 1 0-14Z" fill={C.sun} />
    <path d="M780 320v-26c0-15 13-18 20-27 7 9 20 12 20 27v26Z" fill={C.green} />
    <g fill={C.soft}>
      {[722, 748, 838, 864].map((x) => (
        <path key={x} d={`M${x} 304v-16a7 7 0 0 1 14 0v16Z`} />
      ))}
      {times(5, (i) => (
        <path key={i} d={`M${757 + i * 20} 243v-8a3.5 3.5 0 0 1 7 0v8Z`} />
      ))}
    </g>
  </>
);

const Seoul = () => (
  <>
    <path d="M880 320q240-210 400 0Z" fill={C.mid} />
    <path d="M1117 48h6v32h-6Z" fill={C.clay} />
    <path d="M1113 80h14l4 16h-22ZM1106 96h28l7 15-7 15h-28l-7-15ZM1113 126h14l6 110h-26Z" fill={C.cream} />
    <path d="M1101 107h38v7h-38Z" fill={C.seaDark} />
    <path d="M944 276h136v44H944Z" fill={C.cream} />
    <path d="M944 276h136v7H944Z" fill={C.sea} />
    <g fill={C.clay}>
      {times(6, (i) => (
        <path key={i} d={`M${950 + i * 23.6} 276h7v44h-7Z`} />
      ))}
    </g>
    <path d="M916 277q20-4 40-32h112q20 28 40 32-4 8-12 6-84-13-168 0-8 2-12-6Z" fill={C.ink} />
    <path d="M960 238h104v8H960Z" fill={C.deep} />
  </>
);

const Toronto = () => (
  <>
    <path d="M1236 206h44v114h-44ZM1296 168h38v152h-38ZM1398 150h44v170h-44ZM1462 192h40v128h-40Z" fill={C.soft} />
    <path d="M1358 24h5v58h-5Z" fill={C.clay} />
    <path d="M1356 82h9l3 24h-15ZM1341 106h38l7 11-8 12h-36l-8-12ZM1354 129h13l8 191h-29Z" fill={C.ink} />
    <path d="M1337 115h46v5h-46Z" fill={C.sun} />
    <path d="M1262 236h42v84h-42ZM1384 220h38v100h-38ZM1434 244h52v76h-52ZM1504 226h42v94h-42Z" fill={C.green} />
    <path d="M1284 320q3-38 46-38t46 38Z" fill={C.cream} />
    <path d="M1330 282v38M1306 287v33M1354 287v33" stroke={C.soft} strokeWidth="2.5" />
  </>
);

const tree = ([x, r, fill]) => (
  <g key={x}>
    <path d={`M${x - 1.5} ${322 - r}h3v${r}h-3Z`} fill={C.ink} />
    <ellipse cx={x} cy={312 - r} rx={r * 0.8} ry={r} fill={fill} />
  </g>
);
const TREES = [
  [84, 15, C.green], [110, 11, C.mid], [276, 13, C.green], [350, 10, C.mid], [498, 13, C.green],
  [632, 14, C.mid], [656, 11, C.green], [932, 10, C.green], [1098, 13, C.green], [1166, 15, C.green],
  [1204, 12, C.mid], [1564, 15, C.green],
];

// Lit after sunset: tower blocks, the mosque and the palace.
const WINDOWS = [
  ...[1270, 1286].flatMap((x) => [250, 268, 286].map((y) => [x, y])),
  ...[1392, 1406].flatMap((x) => [236, 256, 276, 296].map((y) => [x, y])),
  ...[1444, 1462].flatMap((x) => [258, 278, 298].map((y) => [x, y])),
  ...[1512, 1530].flatMap((x) => [242, 262, 282].map((y) => [x, y])),
  ...[462, 478, 640, 654].flatMap((x) => [262, 282].map((y) => [x, y])),
].filter((_, index) => index % 5 !== 2);

const HeroScene = () => (
  <svg className="hero__scene" viewBox="0 0 1600 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g className="hero__land">
      <Fuji />
      <path d="M452 246h40v74h-40ZM632 240h34v80h-34ZM596 214h30v106h-30ZM498 224h32v96h-32Z" fill={C.soft} />
      <path d="M0 296q120-40 260-12t240 6v40H0Z" fill={C.mid} />
      <Pagoda />
      <Torii />
      <TokyoTower />
      <Seoul />
      <Toronto />
      <Mosque />
      {TREES.map(tree)}
    </g>
    <g className="hero__windows" fill={C.sun}>
      {WINDOWS.map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y}h7v9h-7Z`} />
      ))}
      <path d="M722 304v-16a7 7 0 0 1 14 0v16ZM748 304v-16a7 7 0 0 1 14 0v16ZM838 304v-16a7 7 0 0 1 14 0v16ZM864 304v-16a7 7 0 0 1 14 0v16Z" />
      <path d="M780 320v-26c0-15 13-18 20-27 7 9 20 12 20 27v26Z" />
      <path d="M964 288h12v32h-12ZM1011 288h12v32h-12ZM1058 288h12v32h-12Z" />
    </g>
    <path d="M0 317q800-10 1600 0v43H0Z" fill={C.deep} />
  </svg>
);

// One country's part of the landscape, for the top of its own pages.
const COUNTRY_PARTS = {
  jp: ["40 44 640 280", <><Fuji /><Pagoda /><Torii /><TokyoTower /></>],
  sk: ["884 36 400 288", <Seoul />],
  cand: ["1226 12 324 312", <Toronto />],
};

export const CountryScene = ({ country, centred }) => {
  const [viewBox, drawing] = COUNTRY_PARTS[country];
  return (
    <svg
      className="country-scene"
      viewBox={viewBox}
      preserveAspectRatio={centred ? "xMidYMax meet" : "xMaxYMax meet"}
      aria-hidden="true"
    >
      {drawing}
    </svg>
  );
};

export default HeroScene;
