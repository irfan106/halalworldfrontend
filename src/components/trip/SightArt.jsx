import React from "react";

const C = {
  deep: "#0f4728", green: "#17633a", mid: "#4c8a66", soft: "#a9cdb7", sun: "#f3b61f", amber: "#e08e2b",
  clay: "#c9472f", clayDark: "#9c3120", brown: "#8a4b26", cream: "#fff6e0", stone: "#e9e3d3", sky: "#bfe0e6",
  sea: "#2f7d86", seaDark: "#1f5f68", ink: "#1c2b23", night: "#0c2b34",
};

const row = (count, draw) => Array.from({ length: count }, (_, index) => draw(index));

const Tree = ({ x, y = 200, size = 1, fill = C.mid }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-3-26h6V0h-6Z" fill={C.brown} />
    <circle cy="-42" r="24" fill={fill} />
  </g>
);

const Ground = ({ fill = C.soft }) => <path d="M0 200q80-22 170-12t150-6v18Z" fill={fill} />;

const Torii = ({ x, y, size }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-62-104q62 11 124 0l4 12q-66 10-132 0Z" fill={C.ink} />
    <path d="M-58-92q58 8 116 0v8q-58 7-116 0ZM-50-68H50v9H-50ZM-42-88h12V0h-14ZM30-88h12l2 88H30Z" fill={C.clay} />
  </g>
);

const Moon = ({ x, y }) => <path d={`M${x} ${y}a20 20 0 1 0 18 30 17 17 0 0 1-18-30Z`} fill={C.sun} />;

const stars = [[24, 34], [88, 18], [150, 44], [286, 26], [304, 74]].map(([x, y]) => (
  <circle key={x} cx={x} cy={y} r="2" fill={C.cream} />
));

// Three sights a city, in the order of the day. The last is usually after dark.
const SIGHTS = {
  tokyo: [
    // Senso-ji's gate and its great red lantern
    <>
      <Ground />
      <path d="M78 104h164v14H78Z" fill={C.clayDark} />
      <path d="M86 118h18v78H86ZM216 118h18v78h-18ZM118 118h10v78h-10ZM192 118h10v78h-10Z" fill={C.clay} />
      <path d="M50 104q36-8 54-46h112q18 38 54 46-110-14-220 0Z" fill={C.ink} />
      <path d="M96 58q12-4 16-16h96q4 12 16 16Z" fill={C.green} />
      <rect x="134" y="114" width="52" height="62" rx="18" fill={C.clay} />
      <path d="M142 112h36v7h-36ZM142 171h36v7h-36Z" fill={C.ink} />
      <path d="M134 131h52M134 145h52M134 159h52" stroke={C.clayDark} strokeWidth="3" />
    </>,
    // Ueno Park's pond
    <>
      <path d="M0 160q90-30 180-14t140-8v62H0Z" fill={C.mid} />
      <Tree x={52} y={156} size={1.3} fill={C.green} />
      <Tree x={106} y={148} size={0.9} fill={C.deep} />
      <Tree x={272} y={146} size={1.25} fill={C.green} />
      <ellipse cx="172" cy="178" rx="136" ry="26" fill={C.sea} />
      <path d="M150 166h54q-4 16-20 16h-20q-12 0-14-16Z" fill="#fff" />
      <path d="M196 168q14-4 8-22-2-10 8-10 9 0 9 9-8-4-8 4 2 20-9 22Z" fill="#fff" />
      <path d="m220 141 9 3-9 3Z" fill={C.amber} />
      <path d="M66 180h34M92 190h40M232 186h38" stroke={C.sky} strokeWidth="3" strokeLinecap="round" />
    </>,
    // Shibuya Crossing after dark
    <>
      {stars}
      <path d="M22 62h62v138H22ZM104 32h58v168h-58ZM180 74h54v126h-54ZM250 46h56v154h-56Z" fill={C.seaDark} />
      <path d="M30 74h46v38H30Z" fill={C.clay} />
      <path d="M112 46h42v58h-42Z" fill={C.sun} />
      <path d="M187 86h40v30h-40Z" fill={C.soft} />
      <path d="M258 60h40v48h-40Z" fill={C.amber} />
      {row(4, (i) => <path key={i} d={`M${34 + i * 11} 124h6v8h-6ZM${116 + i * 10} 116h6v8h-6ZM${190 + i * 10} 128h6v8h-6ZM${262 + i * 10} 120h6v8h-6Z`} fill={C.cream} />)}
      <path d="M0 160h320v40H0Z" fill={C.night} />
      {row(8, (i) => <path key={i} d={`M${46 + i * 30} 168h16l-8 26h-20Z`} fill={C.cream} />)}
    </>,
  ],
  kyoto: [
    // Fushimi Inari's gates
    <>
      <path d="M0 200q60-110 160-104t160 104Z" fill={C.mid} />
      <path d="M130 200 152 118h16l26 82Z" fill={C.stone} />
      <Torii x={160} y={140} size={0.42} />
      <Torii x={160} y={164} size={0.75} />
      <Torii x={160} y={200} size={1.28} />
    </>,
    // Kiyomizu-dera's terrace on its tall timbers
    <>
      <path d="M0 200q26-104 74-100 40 4 90 100Z" fill={C.green} />
      <path d="M88 82h170v28H88Z" fill={C.cream} />
      {row(6, (i) => <path key={i} d={`M${94 + i * 31} 82h6v28h-6Z`} fill={C.brown} />)}
      <path d="M62 84q34-10 58-50h106q24 40 58 50-110-14-222 0Z" fill={C.ink} />
      <path d="M80 110h196v9H80Z" fill={C.brown} />
      {row(7, (i) => <path key={i} d={`M${92 + i * 28} 119h7v81h-7Z`} fill={C.brown} />)}
      <path d="M86 142h184v5H86ZM86 168h184v5H86Z" fill={C.brown} />
      <Tree x={62} size={1.05} fill={C.clay} />
      <Tree x={292} size={0.95} fill={C.clay} />
    </>,
    // Kinkaku-ji over its pond
    <>
      <path d="M0 158q40-70 100-60t110-14 110 74Z" fill={C.green} />
      <path d="M0 154h320v46H0Z" fill={C.sea} />
      <path d="M104 118h112v36H104Z" fill={C.cream} />
      <path d="M112 86h96v26h-96ZM132 54h56v24h-56Z" fill={C.sun} />
      <path d="M88 120q18-2 28-10h88q10 8 28 10-72-8-144 0ZM98 88q18-2 28-12h68q10 10 28 12-62-8-124 0Z" fill={C.brown} />
      <path d="M118 56q22-4 40-24h4q18 20 40 24-42-6-84 0Z" fill={C.brown} />
      <path d="M156 32q-2-10 4-14 6 4 4 14Z" fill={C.sun} />
      {row(4, (i) => <path key={i} d={`M${114 + i * 26} 124h14v30h-14ZM${120 + i * 22} 93h12v14h-12Z`} fill={C.brown} />)}
      <path d="M96 154h128v5H96Z" fill={C.stone} />
      <path d="M124 170h72M108 182h50M176 188h44M40 176h34M244 172h46" stroke={C.sun} strokeWidth="3.5" strokeLinecap="round" />
    </>,
  ],
  osaka: [
    // Osaka Castle
    <>
      <Ground />
      <path d="M86 200 98 142h124l12 58Z" fill={C.stone} />
      <path d="M94 160h132M90 180h140" stroke="#cfc7b2" strokeWidth="3" />
      <path d="M108 116h104v26H108ZM122 82h76v24h-76ZM134 50h52v22h-52Z" fill={C.cream} />
      <path d="M90 120q18-4 26-16h88q8 12 26 16-70-10-140 0ZM106 86q16-4 24-16h60q8 12 24 16-54-8-108 0ZM118 54q16-4 24-26h36q8 22 24 26-42-8-84 0Z" fill={C.green} />
      <path d="M142 28q-9-3-9-13 7 6 13 6ZM178 28q9-3 9-13-7 6-13 6Z" fill={C.sun} />
      {row(4, (i) => <path key={i} d={`M${117 + i * 24} 124h10v10h-10ZM${128 + i * 18} 90h8v9h-8Z`} fill={C.ink} />)}
      <Tree x={48} size={1.1} />
      <Tree x={276} size={1.2} fill={C.green} />
    </>,
    // Tsutenkaku Tower above Shinsekai
    <>
      <path d="m150 60-26 140h16l20-104 20 104h16L170 60Z" fill={C.seaDark} />
      <path d="M136 132h48v9h-48Z" fill={C.seaDark} />
      <path d="M126 38h68l-6 26h-56Z" fill={C.cream} />
      <path d="M130 45h60l-2 9h-56Z" fill={C.clay} />
      <path d="M140 26h40v12h-40ZM157 6h6v20h-6Z" fill={C.seaDark} />
      <path d="M20 132h84v68H20ZM216 124h86v76h-86Z" fill={C.cream} />
      <path d="M14 122h96v16H14ZM210 114h98v16h-98Z" fill={C.green} />
      <path d="M28 146h22v40H28Z" fill={C.clay} />
      <path d="M224 138h20v46h-20Z" fill={C.sun} />
      <path d="M60 150h34v50H60ZM256 146h36v54h-36Z" fill={C.seaDark} />
      {row(3, (i) => <circle key={i} cx={66 + i * 11} cy="150" r="6" fill={C.clay} />)}
      {row(3, (i) => <circle key={i} cx={262 + i * 12} cy="146" r="6" fill={C.clay} />)}
    </>,
    // Dotonbori's signs over the canal
    <>
      {stars}
      <path d="M14 54h84v92H14ZM222 40h84v106h-84Z" fill={C.seaDark} />
      <path d="M24 66h64v44H24Z" fill={C.clay} />
      <circle cx="56" cy="88" r="14" fill={C.cream} />
      <path d="M232 52h28v80h-28Z" fill={C.sun} />
      <path d="M268 52h28v36h-28Z" fill={C.soft} />
      <path d="M268 94h28v38h-28Z" fill={C.amber} />
      {row(4, (i) => <circle key={i} cx={31 + i * 17} cy="126" r="7" fill={C.sun} />)}
      <path d="M0 146h320v54H0Z" fill={C.night} />
      <path d="M84 150q76-52 152 0v10q-76-48-152 0Z" fill={C.clay} />
      {row(6, (i) => <path key={i} d={`M${108 + i * 20} ${112 + Math.abs(i - 2.5) * 3}h3v22h-3Z`} fill={C.cream} />)}
      <path d="M106 114q54-24 108 0" stroke={C.cream} strokeWidth="4" fill="none" />
      <path d="M30 164h54M42 176h34" stroke={C.clay} strokeWidth="5" strokeLinecap="round" />
      <path d="M232 164h40M240 176h48M250 188h24" stroke={C.sun} strokeWidth="5" strokeLinecap="round" />
    </>,
  ],
  seoul: [
    // Gyeongbokgung Palace
    <>
      <path d="M0 200q50-120 120-96 60-70 118 6 46-10 82 90Z" fill={C.soft} />
      <path d="M50 180h220v20H50Z" fill={C.stone} />
      <path d="M72 128h176v52H72Z" fill={C.cream} />
      {row(6, (i) => <path key={i} d={`M${76 + i * 32} 128h8v52h-8Z`} fill={C.clay} />)}
      <path d="M72 124h176v9H72Z" fill={C.sea} />
      <path d="M34 126q30-6 54-36h144q24 30 54 36-126-14-252 0Z" fill={C.ink} />
      <path d="M104 70h112v20H104Z" fill={C.clay} />
      <path d="M72 74q28-6 44-32h88q16 26 44 32-88-12-176 0Z" fill={C.ink} />
      <path d="M140 146h40v34h-40Z" fill={C.seaDark} />
    </>,
    // Seoul Central Masjid on its hill in Itaewon
    <>
      <path d="M0 200q80-50 160-46t160 46Z" fill={C.mid} />
      <path d="M84 104h152v66H84Z" fill={C.cream} />
      <path d="M126 104q-4-42 34-60 38 18 34 60Z" fill={C.green} />
      <path d="M158 28h4v18h-4Z" fill={C.sun} />
      <path d="M58 62h20v112H58ZM242 62h20v112h-20Z" fill={C.cream} />
      <path d="M58 62q0-16 10-26 10 10 10 26ZM242 62q0-16 10-26 10 10 10 26Z" fill={C.green} />
      <path d="M53 84h30v7H53ZM237 84h30v7h-30Z" fill={C.sea} />
      {row(5, (i) => <path key={i} d={`M${94 + i * 28} 170v-32q0-10 10-15 10 5 10 15v32Z`} fill={C.sea} />)}
      <Tree x={24} size={0.9} fill={C.green} />
      <Tree x={298} size={0.9} fill={C.green} />
    </>,
    // N Seoul Tower over the city
    <>
      {stars}
      <path d="M0 200q90-106 170-90t150 90Z" fill={C.green} />
      <path d="M157 8h6v30h-6Z" fill={C.clay} />
      <path d="M152 38h16l4 14h-24ZM138 52h44l6 12-6 12h-44l-6-12Z" fill={C.cream} />
      <path d="M133 61h54v6h-54Z" fill={C.sun} />
      <path d="M150 76h20l5 38h-30Z" fill={C.cream} />
      <path d="M0 160h28v-22h24v30h26v-16h28v48H0ZM214 200v-46h26v-18h26v30h24v-20h30v54Z" fill={C.night} />
      {row(6, (i) => <path key={i} d={`M${8 + i * 16} ${168 + (i % 3) * 9}h6v7h-6ZM${222 + i * 16} ${166 + (i % 3) * 9}h6v7h-6Z`} fill={C.sun} />)}
    </>,
  ],
  busan: [
    // Gamcheon's stacked houses
    <>
      <path d="M20 200q60-150 170-156 90 20 130 156Z" fill={C.mid} />
      {[
        [150, 60, C.sun], [192, 66, C.sea], [112, 92, C.clay], [154, 96, C.cream], [196, 100, C.amber], [238, 104, C.sky],
        [74, 128, C.sky], [116, 130, C.amber], [158, 132, C.sea], [200, 134, C.sun], [242, 138, C.clay],
        [42, 164, C.sun], [84, 166, C.cream], [126, 166, C.clay], [168, 168, C.sky], [210, 168, C.cream], [252, 170, C.sea],
      ].map(([x, y, fill]) => (
        <g key={`${x}-${y}`}>
          <path d={`M${x} ${y}h38v36h-38Z`} fill={fill} />
          <path d={`M${x - 2} ${y - 5}h42v7h-42Z`} fill={C.seaDark} />
          <path d={`M${x + 7} ${y + 10}h8v9h-8ZM${x + 23} ${y + 10}h8v9h-8Z`} fill={C.ink} />
        </g>
      ))}
    </>,
    // A stall at Jagalchi Market
    <>
      <path d="M52 66h8v134h-8ZM260 66h8v134h-8Z" fill={C.brown} />
      <path d="M38 52h244v30H38Z" fill={C.cream} />
      {row(4, (i) => <path key={i} d={`M${38 + i * 70} 52h35v30h-35Z`} fill={C.sea} />)}
      {row(7, (i) => <path key={i} d={`M${38 + i * 35} 82h${i === 6 ? 34 : 35}q-17 20-${i === 6 ? 34 : 35} 0Z`} fill={i % 2 ? C.cream : C.sea} />)}
      <path d="M34 140h252v14H34Z" fill={C.brown} />
      <path d="M46 154h228v46H46Z" fill={C.seaDark} />
      <path d="M58 126h92l-6 14H64ZM170 126h92l-6 14h-80Z" fill={C.sky} />
      {[[102, 120], [214, 120]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-34 0q24-20 52-2l16-12v28L18 2q-28 18-52-2Z" fill={C.clay} />
          <circle cx="-20" cy="-2" r="2.5" fill={C.ink} />
        </g>
      ))}
      <path d="M100 168h120v20H100Z" fill={C.sun} />
    </>,
    // Haeundae Beach in the evening
    <>
      {stars}
      <Moon x={132} y={20} />
      <path d="M196 60h26v84h-26ZM228 34h30v110h-30ZM264 50h26v94h-26Z" fill={C.seaDark} />
      {row(7, (i) => <path key={i} d={`M${202 + (i % 2) * 9} ${68 + i * 10}h5v5h-5ZM${235 + (i % 2) * 10} ${44 + i * 13}h6v6h-6ZM${270 + (i % 2) * 9} ${60 + i * 11}h5v5h-5Z`} fill={C.sun} />)}
      <path d="M0 140h320v60H0Z" fill={C.sea} />
      <path d="M96 150h44M104 160h28M206 152h70M30 156h36" stroke={C.sun} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M0 176q80-16 160 0t160-4v28H0Z" fill="#eac489" />
      <path d="M0 176q80-16 160 0t160-4" stroke={C.cream} strokeWidth="5" fill="none" />
      <path d="m62 146 8 48h-5l-8-47Z" fill={C.cream} />
      <path d="M22 152q32-40 76-12-38-4-76 12Z" fill={C.clay} />
    </>,
  ],
  toronto: [
    // The Royal Ontario Museum and its crystal
    <>
      <Ground />
      <path d="M180 92h118v108H180Z" fill="#d9b98c" />
      <path d="M172 82h134v14H172Z" fill={C.brown} />
      {row(3, (i) => <path key={i} d={`M${200 + i * 32} 186v-50q0-10 9-14 9 4 9 14v50Z`} fill={C.seaDark} />)}
      <path d="M34 200 62 74l66-38 20 60-20 104Z" fill={C.sea} />
      <path d="m128 36 78 62-34 102h-44l20-104Z" fill={C.seaDark} />
      <path d="m62 74 50 36-36 90M112 110l36-14M112 110l16 90M148 96l24 104M128 36l20 60 58 2" fill="none" stroke={C.sky} strokeWidth="4" />
    </>,
    // St. Lawrence Market's brick hall
    <>
      <Ground />
      <path d="M52 108 160 40l108 68v92H52Z" fill={C.clay} />
      <path d="M40 110 160 34l120 76-8 10L160 50 48 120Z" fill={C.ink} />
      <path d="M126 122v-14q0-26 34-34 34 8 34 34v14Z" fill={C.cream} />
      <path d="M158 74h4v48h-4ZM126 102h68v4h-68Z" fill={C.clayDark} />
      {row(6, (i) => <path key={i} d={`M${64 + i * 32} 136h32l${i < 3 ? -6 : 6} 18h-32Z`} fill={i % 2 ? C.cream : C.green} />)}
      <path d="M74 156h50v44H74ZM196 156h50v44h-50Z" fill={C.seaDark} />
      <path d="M138 156h44v44h-44Z" fill={C.brown} />
      {[[82, C.sun], [96, C.amber], [110, C.sun], [204, C.mid], [218, C.clay], [232, C.mid]].map(([x, fill]) => (
        <circle key={x} cx={x + 3} cy="188" r="8" fill={fill} />
      ))}
    </>,
    // The CN Tower by night
    <>
      {stars}
      <path d="M20 112h40v88H20ZM68 84h38v116H68ZM206 96h40v104h-40ZM254 124h44v76h-44Z" fill={C.seaDark} />
      {row(6, (i) => <path key={i} d={`M${28 + (i % 2) * 14} ${122 + i * 11}h6v6h-6ZM${76 + (i % 2) * 14} ${96 + i * 14}h6v6h-6ZM${214 + (i % 2) * 14} ${108 + i * 12}h6v6h-6ZM${264 + (i % 2) * 14} ${134 + i * 9}h6v5h-6Z`} fill={C.sun} />)}
      <path d="M157 0h6v44h-6Z" fill={C.clay} />
      <path d="M154 38h12l3 18h-18Z" fill={C.cream} />
      <path d="M140 56h40l7 9-8 12h-38l-8-12Z" fill={C.cream} />
      <path d="M134 63h52v5h-52Z" fill={C.clay} />
      <path d="M151 77h18l9 123h-36Z" fill={C.cream} />
      <path d="M196 200q4-34 34-38 30 4 34 38Z" fill={C.soft} />
      <path d="M0 184h320v16H0Z" fill={C.sea} />
    </>,
  ],
};

// Water, roads and skylines run past the left edge, so those drawings fade out there.
const runsOff = (city, index) => index === 2 || (city === "tokyo" && index === 1);

const SightArt = ({ city, index }) => (
  <svg
    className={runsOff(city, index) ? "sight-art sight-art--fades" : "sight-art"}
    viewBox="0 0 320 200"
    preserveAspectRatio="xMaxYMax meet"
    aria-hidden="true"
  >
    {SIGHTS[city][index]}
  </svg>
);

export default SightArt;
