import React from "react";

const C = { deep: "#0f4728", green: "#17633a", mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", amber: "#e08e2b", clay: "#c9472f", cream: "#fff6e0", sea: "#2f7d86", seaDark: "#1f5f68", brown: "#8a4b26" };

const ART = {
  // A notebook of places
  listings: (
    <>
      <path d="M40 18h84q10 0 10 10v112H40Z" fill={C.green} />
      <path d="M50 28h74v102H50Z" fill={C.cream} />
      <path d="M62 50h.1M62 74h.1M62 98h.1" stroke={C.sun} strokeWidth="12" strokeLinecap="round" />
      <path d="M78 50h34M78 74h26M78 98h32" stroke={C.soft} strokeWidth="7" strokeLinecap="round" />
      <path d="M34 40h14M34 64h14M34 88h14M34 112h14" stroke={C.deep} strokeWidth="5" strokeLinecap="round" />
      <path d="m126 128 26-52 12 6-26 52-13 8Z" fill={C.clay} />
    </>
  ),
  // A map with a pin beside the right street
  map: (
    <>
      <path d="m24 44 44-14 44 14 44-14v98l-44 14-44-14-44 14Z" fill="#fff" />
      <path d="m68 30 44 14v98l-44-14Z" fill={C.soft} />
      <path d="M24 100q50-22 84-6t48-22M52 36v100M132 38v100" fill="none" stroke={C.sun} strokeWidth="6" />
      <path d="M92 104C70 78 64 68 64 54a28 28 0 0 1 56 0c0 14-6 24-28 50Z" fill={C.clay} />
      <circle cx="92" cy="54" r="11" fill="#fff" />
    </>
  ),
  // A restaurant's website with its opening sign
  website: (
    <>
      <path d="M22 28q0-8 8-8h120q8 0 8 8v100H22Z" fill="#fff" />
      <path d="M22 28q0-8 8-8h120q8 0 8 8v12H22Z" fill={C.seaDark} />
      <path d="M34 30h.1M46 30h.1M58 30h.1" stroke={C.sun} strokeWidth="6" strokeLinecap="round" />
      <path d="m62 74 28-18 28 18" fill="none" stroke={C.brown} strokeWidth="4" />
      <path d="M46 74h88v36H46Z" fill={C.green} />
      <circle cx="66" cy="92" r="10" fill={C.cream} />
      <path d="M66 86v6l4 3" fill="none" stroke={C.green} strokeWidth="3" strokeLinecap="round" />
      <path d="M86 86h36M86 98h24" stroke={C.cream} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
};

const SourceArt = ({ source }) => (
  <svg viewBox="0 0 180 142" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    {ART[source]}
  </svg>
);

export default SourceArt;
