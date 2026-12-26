import React from "react";
import PrayerArt from "../explore/PrayerArt";

const C = { deep: "#0f4728", green: "#17633a", mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", clay: "#c9472f", cream: "#fff6e0", water: "#9fd0d9", ink: "#1c2b23" };

const LAND = ["#dcebe2", "#c9dfd1", "#dcebe2"];
const smallPins = [[118, 150], [392, 172]];
const pin = "M0 0C-18-22-26-32-26-46a26 26 0 0 1 52 0C26-32 18-22 0 0Z";

const PIN_ART = { Restaurant: "restaurant", Mosque: "mosque" };

const PinFace = ({ kind, type }) => {
  if (PIN_ART[kind]) {
    return <PrayerArt kind={PIN_ART[kind]} x="-16" y="-63" width="32" height="32" />;
  }
  if (kind === "Enumber") {
    return (
      <text y="-38" textAnchor="middle" fontSize="24" fontWeight="700" fill={C.ink} style={{ fontFamily: "var(--display)" }}>
        E
      </text>
    );
  }
  return (
    <path
      d={type === "correction" ? "M0-60v17M0-34v.1" : "M0-58v24M-12-46h24"}
      stroke={C.ink}
      strokeWidth="6"
      strokeLinecap="round"
    />
  );
};

// A folded map. The big pin takes on whatever is being told about.
export const MapScene = ({ type, kind }) => (
  <svg className="country-scene map-scene" viewBox="0 0 480 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path d="M0 260q130-46 260-26t220-8v34Z" fill={C.soft} />
    {LAND.map((fill, index) => {
      const x = 60 + index * 125;
      const [left, right] = index % 2 ? [88, 108] : [108, 88];
      return (
        <g key={x}>
          <clipPath id={`fold-${index}`}>
            <path d={`M${x} ${left}L${x + 125} ${right}V${right + 144}L${x} ${left + 144}Z`} />
          </clipPath>
          <path d={`M${x} ${left}L${x + 125} ${right}V${right + 144}L${x} ${left + 144}Z`} fill={fill} />
          <g clipPath={`url(#fold-${index})`}>
            <path d="M330 270q-10-70 50-84t70-50v140Z" fill={C.water} />
            <path d="M78 196h60v40H78ZM250 104h54v32h-54Z" fill={C.soft} />
            <path d="M50 178q100-26 190-6t200-44M170 80l-22 190M300 80l22 190" fill="none" stroke="#fff" strokeWidth="11" />
            <path d="M60 130l140-10M210 226l110 6M360 80l-20 90" fill="none" stroke="#fff" strokeWidth="5" />
          </g>
        </g>
      );
    })}
    {smallPins.map(([x, y]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(.62)`}>
        <path d={pin} fill={C.green} />
        <circle cy="-46" r="9" fill="#fff" />
      </g>
    ))}
    <g transform="translate(248 206) scale(2.3)">
      <ellipse rx="12" ry="3.5" fill={C.deep} opacity=".25" />
      <g key={`${type}-${kind}`} className="map-scene__pin">
        <path d={pin} fill={type === "correction" ? C.clay : C.sun} />
        <circle cy="-46" r="20" fill={C.cream} />
        <PinFace kind={kind} type={type} />
      </g>
    </g>
  </svg>
);

// An envelope with a stamp, for everything else.
export const LetterScene = () => (
  <svg className="country-scene" viewBox="0 0 480 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path d="M0 260q130-46 260-26t220-8v34Z" fill={C.soft} />
    <path d="M126 96 256 30l130 66v148H126Z" fill={C.mid} />
    <path d="M150 58h212v130H150Z" fill="#fff" />
    <path d="M174 84h110M174 104h164M174 124h140" stroke={C.soft} strokeWidth="8" strokeLinecap="round" />
    <path d="M126 96l130 82L386 96v148H126Z" fill={C.green} />
    <path d="M126 244l102-84 28 18 28-18 102 84Z" fill={C.deep} />
    <path d="M312 70h34v40h-34Z" fill={C.sun} />
    <circle cx="329" cy="90" r="9" fill={C.clay} />
  </svg>
);
