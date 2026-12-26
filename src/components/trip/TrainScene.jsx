import React from "react";

const C = { mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", clay: "#c9472f", cream: "#fff6e0", sea: "#2f7d86", seaDark: "#1f5f68" };

// What you pass on the way: Mount Fuji, Korea's rounded hills, the Rockies.
const VIEWS = {
  jp: (
    <>
      <path d="M96 208 218 62q26-14 52 0l122 146Z" fill={C.sea} />
      <path d="M176 112 218 62q26-14 52 0l42 50-22-8-18 14-26-16-26 16-20-14Z" fill="#fff" />
    </>
  ),
  sk: (
    <>
      <path d="M40 208q70-124 140-52 60-116 134-24 66-40 126 76Z" fill={C.mid} />
      <path d="M176 208q80-92 156-18 50-36 108 18Z" fill={C.sea} />
    </>
  ),
  cand: (
    <>
      <path d="M50 208 150 82l54 66 62-96 74 104 38-40 72 92Z" fill={C.sea} />
      <path d="m124 114 26-32 26 32-14 10-12-12-12 12ZM240 92l26-40 29 40-16 12-13-14-12 14ZM358 136l20-20 22 28-14 4-10-10Z" fill="#fff" />
    </>
  ),
};

const Tree = ({ x }) => <path d={`M${x - 11} 260v-22a11 15 0 0 1 22 0v22Z`} fill={C.mid} />;

const TrainScene = ({ country }) => (
  <svg className="country-scene train-scene" viewBox="0 0 480 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <circle cx="404" cy="62" r="25" fill={C.sun} />
    {VIEWS[country]}
    <path d="M0 260q120-54 250-34t230-8v42Z" fill={C.soft} />
    {[62, 178, 294, 410].map((x) => (
      <path key={x} d={`M${x} 214h20v46h-20Z`} fill={C.cream} />
    ))}
    <path d="M0 206h480v11H0Z" fill={C.seaDark} />
    <g className="train-scene__train">
      <path d="M24 202q-10-6 6-15 36-32 78-33h264q42 1 78 33 16 9 6 15Z" fill="#fff" />
      <path d="M18 193h444q2 5-6 9H24q-8-4-6-9Z" fill={C.seaDark} />
      <path d="M34 184h412l8 5H26Z" fill={C.clay} />
      <path d="M62 170q18-12 34-13v13ZM418 170q-18-12-34-13v13Z" fill={C.seaDark} />
      {[112, 134, 156, 178, 200, 254, 276, 298, 320, 342].map((x) => (
        <rect key={x} x={x} y="163" width="15" height="11" rx="3" fill={C.seaDark} />
      ))}
      <path d="M233 154h3v48h-3ZM244 154h3v48h-3Z" fill={C.soft} />
    </g>
    <Tree x={128} />
    <Tree x={356} />
  </svg>
);

export default TrainScene;
