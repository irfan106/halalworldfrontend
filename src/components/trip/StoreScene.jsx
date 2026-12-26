import React from "react";

const C = { deep: "#0f4728", green: "#17633a", mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", amber: "#e08e2b", clay: "#c9472f", cream: "#fff6e0", sky: "#bfe0e6", sea: "#2f7d86", seaDark: "#1f5f68" };

const SHELVES = [
  [[C.clay, 14], [C.sun, 18], [C.sea, 13], [C.cream, 16], [C.amber, 14]],
  [[C.sea, 16], [C.cream, 13], [C.clay, 17], [C.mid, 14], [C.sun, 15]],
];

const Shelf = ({ x, y, items }) => (
  <g transform={`translate(${x} ${y})`}>
    {items.map(([fill, height], index) => (
      <rect key={index} x={index * 18} y={-height} width="13" height={height} rx="2" fill={fill} />
    ))}
    <path d="M-4 0h96v4H-4Z" fill={C.seaDark} />
  </g>
);

// A small convenience store with its shelves in view.
const StoreScene = () => (
  <svg className="country-scene store-scene" viewBox="0 0 480 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path d="M0 260q130-46 260-26t220-8v34Z" fill={C.soft} />
    <path d="M88 96h318v164H88Z" fill={C.cream} />
    <path d="M78 66h338v44H78Z" fill={C.green} />
    <path d="M78 66h338v9H78ZM78 101h338v9H78Z" fill={C.sun} />
    <circle cx="247" cy="88" r="9" fill={C.cream} />
    <path d="M104 128h120v112H104ZM326 128h66v112h-66Z" fill={C.sky} />
    <Shelf x={118} y={168} items={SHELVES[0]} />
    <Shelf x={118} y={204} items={SHELVES[1]} />
    <Shelf x={118} y={238} items={SHELVES[0]} />
    <path d="M334 178h50v62h-50Z" fill={C.amber} />
    <path d="M334 178h50v8h-50Z" fill={C.clay} />
    <path d="M240 124h72v136h-72Z" fill={C.seaDark} />
    <g className="store-scene__doors">
      {/* A handle is a hole in each door, so it slides along with it. */}
      <path d="M244 128h31v132h-31ZM268 184v24h3v-24Z" fill={C.sky} />
      <path d="M277 128h31v132h-31ZM281 184v24h3v-24Z" fill={C.sky} />
    </g>
    <path d="M40 260v-34q0-20 15-20t15 20v34Z" fill={C.mid} />
    <path d="M424 260v-46h26v46Z" fill={C.clay} />
    <path d="M424 224h26v14h-26Z" fill={C.cream} />
    <path d="M420 208h34v8h-34Z" fill={C.deep} />
  </svg>
);

export default StoreScene;
