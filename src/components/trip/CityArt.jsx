import React from "react";

// Our own flat city posters, drawn on a 600 x 400 canvas with the landmark near
// the middle so they can be cropped to any shape.
const C = {
  deep: "#0f4728",
  green: "#17633a",
  mid: "#4c8a66",
  soft: "#a9cdb7",
  mist: "#dcebe2",
  sun: "#f3b61f",
  clay: "#c9472f",
  clayDark: "#9c3120",
  cream: "#fff6e0",
  sky: "#bfe0e6",
  sea: "#2f7d86",
  seaDark: "#1f5f68",
  dusk: "#f7cf9b",
  stone: "#e9e3d3",
  amber: "#e08e2b",
  ink: "#1c2b23",
};

const repeat = (count, draw) => Array.from({ length: count }, (_, index) => draw(index));

const Fuji = () => (
  <>
    <rect width="600" height="400" fill={C.dusk} />
    <circle cx="430" cy="130" r="54" fill={C.clay} />
    <path d="M0 320 250 110q22-16 46 0L600 330v70H0Z" fill={C.seaDark} />
    <path d="M182 167 250 110q22-16 46 0l66 48-28 22-24-18-26 28-28-30-24 24-20-22Z" fill="#fff" />
    <path d="M0 322q150-46 300-6t300-14v98H0Z" fill={C.green} />
    <path d="M0 360q160-34 320-6t280-12v58H0Z" fill={C.deep} />
    <g fill={C.clay}>
      {repeat(5, (i) => (
        <path key={i} d={`M${122 - i * 7} ${206 + i * 28}h${56 + i * 14}l12 12H${110 - i * 7}Z`} />
      ))}
      <path d="M147 160h6v46h-6Z" />
    </g>
    <g fill={C.cream}>{repeat(5, (i) => <rect key={i} x={126} y={218 + i * 28} width="48" height="16" />)}</g>
  </>
);

const Tokyo = () => (
  <>
    <rect width="600" height="400" fill={C.sky} />
    <circle cx="150" cy="110" r="42" fill={C.sun} />
    <g fill={C.soft}>
      <path d="M0 250h60v-50h50v80h40v-60h54v40h46v-90h44v120h70v-70h50v50h56v-80h46v60h44v-40h40v190H0Z" />
    </g>
    <path d="M318 46h4l7 90 22 110 46 130h-34l-20-60h-46l-20 60h-34l46-130 22-110Z" fill={C.clay} />
    <path d="M300 170h40l6 26h-52ZM281 262h78l4 16h-86Z" fill={C.cream} />
    <path d="M320 316q22 0 28 60h-56q6-60 28-60Z" fill={C.sky} />
    <path d="M0 330h70v-34h60v44h74v-26h56v60h130v-46h66v24h60v-40h84v88H0Z" fill={C.green} />
    <rect y="372" width="600" height="28" fill={C.deep} />
    <g fill={C.sun}>
      {repeat(9, (i) => <rect key={i} x={22 + i * 64 + (i > 3 ? 20 : 0)} y={344 + (i % 2) * 8} width="9" height="12" />)}
    </g>
  </>
);

const torii = (x, y, scale) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-104-120q104 20 208 0l6 20q-110 18-220 0Z" fill={C.ink} />
    <path d="M-98-100q98 14 196 0v14q-98 12-196 0ZM-84-62H84v15H-84Z" fill={C.clay} />
    <path d="M-68-92h20l-4 212h-24ZM48-92h20l8 212H52Z" fill={C.clay} />
    <path d="M-77 98h27v22h-28ZM51 98h26l1 22H52Z" fill={C.ink} />
    <path d="M-9-88H9v26H-9Z" fill={C.clayDark} />
  </g>
);

const Kyoto = () => (
  <>
    <rect width="600" height="400" fill={C.mist} />
    <path d="M0 190Q90 90 200 150t210-40 190 70v220H0Z" fill={C.soft} />
    <path d="M0 250q120-80 260-20t340-30v200H0Z" fill={C.mid} />
    <path d="M0 330q160-40 300-10t300-16v96H0Z" fill={C.green} />
    <path d="M250 400 286 268h28l36 132Z" fill={C.stone} />
    {torii(300, 268, 0.36)}
    {torii(300, 270, 0.62)}
    {torii(300, 262, 1.12)}
  </>
);

const roof = (y, half, drop, fill) => (
  <path key={y} d={`M${300 - half} ${y + drop}q${half * 0.42}-4 ${half * 0.55}-${drop}h${half * 0.9}q${half * 0.13} ${drop - 4} ${half * 0.55} ${drop}q-${half}-14-${half * 2} 0Z`} fill={fill} />
);

const Osaka = () => (
  <>
    <rect width="600" height="400" fill={C.dusk} />
    <circle cx="470" cy="112" r="46" fill={C.sun} />
    <path d="M0 290q90-54 190-26t220-10 190 16v130H0Z" fill={C.soft} />
    <path d="M176 400 200 290h200l24 110Z" fill={C.stone} />
    <path d="M194 318h212M188 346h224M182 374h236" stroke="#cfc7b2" strokeWidth="4" />
    <g fill={C.cream}>
      <rect x="216" y="244" width="168" height="48" />
      <rect x="236" y="188" width="128" height="40" />
      <rect x="256" y="132" width="88" height="40" />
    </g>
    <g fill={C.ink}>
      {repeat(5, (i) => <rect key={i} x={230 + i * 30} y="262" width="14" height="16" />)}
      {repeat(4, (i) => <rect key={i} x={249 + i * 29} y="204" width="13" height="14" />)}
      {repeat(3, (i) => <rect key={i} x={266 + i * 27} y="148" width="13" height="13" />)}
    </g>
    {roof(222, 118, 26, C.green)}
    {roof(166, 96, 26, C.green)}
    {roof(100, 78, 36, C.deep)}
    <path d="M262 100q-12-4-12-18 10 8 18 8ZM338 100q12-4 12-18-10 8-18 8Z" fill={C.sun} />
    <path d="M0 356q80-26 176-10l-10 54H0ZM600 356q-80-26-176-10l10 54h166Z" fill={C.green} />
  </>
);

const Seoul = () => (
  <>
    <rect width="600" height="400" fill={C.sky} />
    <path d="M0 260Q150 120 300 170t300 50v180H0Z" fill={C.mid} />
    <path d="M296 30h8v44h-8Z" fill={C.clay} />
    <path d="M290 74h20l6 26h-32ZM278 100h44l8 20-8 20h-44l-8-20Z" fill={C.cream} />
    <path d="M272 116h56v8h-56Z" fill={C.seaDark} />
    <path d="M288 140h24l6 60h-36Z" fill={C.cream} />
    <path d="M0 300q160-60 320-20t280-16v136H0Z" fill={C.green} />
    <g>
      <rect x="120" y="318" width="360" height="82" fill={C.cream} />
      <g fill={C.clay}>{repeat(7, (i) => <rect key={i} x={132 + i * 55} y="318" width="14" height="82" />)}</g>
      <rect x="120" y="318" width="360" height="12" fill={C.sea} />
      <path d="M72 318q34-6 70-54h316q36 48 70 54-6 10-20 8-208-20-416 0-14 2-20-8Z" fill={C.ink} />
      <path d="M150 256h300v12H150Z" fill={C.deep} />
    </g>
  </>
);

const Busan = () => (
  <>
    <rect width="600" height="400" fill={C.dusk} />
    <circle cx="300" cy="196" r="60" fill={C.clay} />
    <path d="M0 230q80-70 170-30t150 20 130-30 150 30v60H0Z" fill={C.soft} />
    <g fill={C.green}>
      <path d="M40 130h34v150H40ZM80 96h30v184H80ZM486 110h30v170h-30ZM522 82h34v198h-34Z" />
    </g>
    <rect y="270" width="600" height="130" fill={C.sea} />
    <path d="M0 246h600v11H0Z" fill={C.ink} />
    <path d="M176 120h12v176h-12ZM412 120h12v176h-12Z" fill={C.ink} />
    <path d="M0 200q110 10 182-76 118 200 236 0 72 86 182 76" fill="none" stroke={C.ink} strokeWidth="5" />
    <g stroke={C.ink} strokeWidth="2.5">
      {repeat(9, (i) => {
        const x = 206 + i * 23.5;
        const t = (x - 182) / 236;
        return <path key={i} d={`M${x} ${124 + 400 * t * (1 - t)}V246`} />;
      })}
    </g>
    <path d="M240 290h120M210 312h180M256 334h88M80 326h70M450 306h80" stroke={C.dusk} strokeWidth="5" strokeLinecap="round" opacity=".7" />
    <path d="M0 384q150-30 300-8t300-6v30H0Z" fill={C.stone} />
  </>
);

const Toronto = () => (
  <>
    <rect width="600" height="400" fill={C.mist} />
    <circle cx="126" cy="104" r="42" fill={C.sun} />
    <g fill={C.soft}>
      <path d="M40 190h54v110H40ZM112 150h44v150h-44ZM384 130h54v170h-54ZM454 176h48v124h-48ZM514 150h46v150h-46Z" />
    </g>
    <g fill={C.green}>
      <path d="M72 226h58v90H72ZM170 196h50v120h-50ZM340 206h44v110h-44ZM416 222h60v94h-60ZM494 236h56v80h-56Z" />
    </g>
    <path d="M296 16h8v80h-8Z" fill={C.clay} />
    <path d="M294 84h12l3 34h-18ZM274 118h52l8 14-10 16h-48l-10-16Z" fill={C.ink} />
    <path d="M270 130h60v6h-60Z" fill={C.sun} />
    <path d="M288 148h24l10 168h-44Z" fill={C.ink} />
    <path d="M196 316q4-50 58-50t58 50Z" fill={C.cream} />
    <path d="M254 266v50M224 274v42M284 274v42" stroke={C.soft} strokeWidth="3" />
    <rect y="312" width="600" height="88" fill={C.sea} />
    <path d="M70 336h90M210 352h160M430 334h90M120 374h110M390 376h120" stroke={C.mist} strokeWidth="5" strokeLinecap="round" opacity=".7" />
    <path d="M330 340h58l-10 14h-40ZM358 338v-40l24 36Z" fill={C.cream} />
  </>
);

// The A-Bomb Dome beside the river, and Hiroshima's paper cranes.
const crane = (x, y, size, fill) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-4 0-44-34 6-14ZM4 0 44-34-6-14Z" fill={fill} />
    <path d="M-10-2 0-14 10-2 0 12ZM8-2 34 12l-8 2ZM-8-2-34 8l6 4Z" fill={C.cream} />
  </g>
);

const Hiroshima = () => (
  <>
    <rect width="600" height="400" fill={C.sky} />
    <path d="M0 250q90-70 200-30t200-24 200 30v100H0Z" fill={C.soft} />
    <path d="M0 292q120-34 300-10t300-10v40H0Z" fill={C.mid} />
    <path d="M176 210h66v86h-66ZM358 196h66v100h-66Z" fill="#c9b79a" />
    <path d="M236 176h128v120H236Z" fill="#d9c9ac" />
    <path d="M176 210l14-10 12 8 18-14 22 10v8ZM358 196l20-8 16 12 14-16 16 16Z" fill="#c9b79a" />
    <g fill={C.ink}>
      {repeat(3, (i) => <path key={i} d={`M${252 + i * 36} 196h20v34h-20ZM${252 + i * 36} 246h20v50h-20Z`} />)}
      {repeat(2, (i) => <path key={i} d={`M${186 + i * 27} 224h16v26h-16ZM${186 + i * 27} 262h16v26h-16ZM${370 + i * 27} 214h16v30h-16ZM${370 + i * 27} 258h16v30h-16Z`} />)}
    </g>
    <path d="M230 166h140v14H230Z" fill="#b39f80" />
    <g fill="none" stroke={C.ink} strokeWidth="5">
      <path d="M242 166q0-76 58-76t58 76M270 166q0-70 30-76M330 166q0-70-30-76M300 90v76M247 138h106M262 112h76" />
    </g>
    <rect y="306" width="600" height="94" fill={C.sea} />
    <path d="M0 296h600v14H0Z" fill={C.stone} />
    <path d="M230 330h140M200 350h80M310 350h90M254 372h110M60 336h80M460 342h90" stroke={C.mist} strokeWidth="5" strokeLinecap="round" opacity=".7" />
    {crane(168, 118, 0.9, C.clay)}
    {crane(426, 92, 1.1, C.sun)}
    {crane(396, 154, 0.7, C.clay)}
  </>
);

const Fukuoka = () => (
  <>
    <rect width="600" height="400" fill={C.dusk} />
    <circle cx="206" cy="128" r="46" fill={C.clay} />
    <path d="M0 262q100-50 220-22t380-20v90H0Z" fill={C.soft} />
    <path d="M60 236h60v70H60ZM132 250h60v56h-60ZM420 228h70v78h-70ZM502 246h60v60h-60Z" fill={C.mid} />
    <path d="M297 20h6v46h-6Z" fill={C.clay} />
    <path d="m262 86 38-26 38 26v222h-76Z" fill={C.sea} />
    <path d="M300 60v248h-38V86Z" fill={C.seaDark} />
    <g stroke={C.sky} strokeWidth="3">
      {repeat(8, (i) => <path key={i} d={`M262 ${108 + i * 25}h76`} />)}
      <path d="M281 74v234M319 74v234" />
    </g>
    <path d="M256 112h88v20h-88Z" fill={C.sun} />
    <path d="M232 292h136v24H232Z" fill={C.cream} />
    <path d="M0 312h600v88H0Z" fill={C.sea} />
    <path d="M0 312q150 30 300 10t300 6v-22H0Z" fill="#eac489" />
    <path d="M210 352h80M320 346h110M240 374h150M70 356h80M470 372h80" stroke={C.cream} strokeWidth="5" strokeLinecap="round" opacity=".75" />
    {[[186, 1], [420, 1.1], [456, 0.8]].map(([x, size]) => (
      <g key={x} transform={`translate(${x} 318) scale(${size})`}>
        <path d="M-4-40h8V0h-8Z" fill="#8a4b26" />
        <circle cy="-54" r="28" fill={C.green} />
      </g>
    ))}
  </>
);

const Sapporo = () => (
  <>
    <rect width="600" height="400" fill={C.sky} />
    <path d="M0 250 130 130l90 84 90-110 110 100 70-56 110 102v150H0Z" fill={C.seaDark} />
    <path d="m130 130-44 41 26-4 20 16 22-18 24 4ZM310 104l-40 48 26-4 16 14 20-16 28 2ZM490 148l-36 29 24-2 14 12 16-14 20 6Z" fill="#fff" />
    <path d="M0 318q150-34 300-14t300-8v104H0Z" fill="#fff" />
    <path d="M190 236h220v110H190Z" fill={C.cream} />
    <path d="M170 240 206 190h188l36 50Z" fill={C.clay} />
    <path d="m196 204 10-14h188l10 14q-40 10-60 0t-60 2-88-2Z" fill="#fff" />
    <path d="M264 128h72v110h-72Z" fill={C.cream} />
    <path d="m250 132 50-60 50 60Z" fill={C.clay} />
    <path d="m276 101 24-29 24 29q-24 12-48 0Z" fill="#fff" />
    <path d="M297 52h6v24h-6Z" fill={C.ink} />
    <circle cx="300" cy="172" r="25" fill="#fff" stroke={C.ink} strokeWidth="6" />
    <path d="M300 157v15l10 7" fill="none" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
    <g fill={C.green}>
      {repeat(5, (i) => (i === 2 ? null : <path key={i} d={`M${204 + i * 42} 262h24v34h-24Z`} />))}
      <path d="M284 290h32v56h-32Z" />
    </g>
    <path d="M190 306h220v7H190Z" fill={C.soft} />
    <path d="M0 356q150-26 300-10t300-6v60H0Z" fill={C.mist} />
    <g fill="#fff">{repeat(14, (i) => <circle key={i} cx={30 + i * 42} cy={40 + ((i * 53) % 130)} r={i % 3 === 0 ? 5 : 3.5} />)}</g>
  </>
);

const Jeju = () => (
  <>
    <rect width="600" height="400" fill={C.dusk} />
    <circle cx="414" cy="118" r="48" fill={C.clay} />
    <rect y="230" width="600" height="170" fill={C.sea} />
    <path d="M110 260q30-16 52-106l22-20 18 14 26-16 30 12 36-14 30 14 34-10 24 18 22-8 18 20q22 76 62 96Z" fill={C.green} />
    <path d="m184 134 18 14 26-16 30 12 36-14 30 14 34-10 24 18 22-8 18 20q-120 26-260-10Z" fill={C.mid} />
    <path d="M170 170q-8 50-32 86h40q14-40 14-84ZM404 172q6 54 32 86h-46q-10-40-6-84Z" fill={C.deep} />
    <path d="M0 250q120-20 260 4t340-8v24H0Z" fill={C.soft} />
    <path d="M210 290h110M350 300h100M180 316h70M50 300h90M490 306h70" stroke={C.dusk} strokeWidth="5" strokeLinecap="round" opacity=".7" />
    <path d="M0 352q150-34 300-12t300-12v72H0Z" fill={C.deep} />
    <g transform="translate(228 384)">
      <path d="M-30 6v-58q0-16 30-16t30 16V6Z" fill="#6c7a74" />
      <path d="M-25-64q0-36 25-36t25 36Z" fill="#6c7a74" />
      <path d="M-34-82h68v9h-68ZM-22-90q2-18 22-18t22 18Z" fill="#4f5d57" />
      <circle cx="-10" cy="-62" r="6" fill={C.cream} /><circle cx="10" cy="-62" r="6" fill={C.cream} />
      <path d="M-4-60h8l3 14h-14ZM-22-30h34v9h-34ZM-10-14h34v9h-34Z" fill="#4f5d57" />
    </g>
    {[[300, 366], [330, 374], [314, 350], [352, 360], [372, 376]].map(([x, y]) => (
      <g key={x}>
        <circle cx={x} cy={y} r="14" fill={C.sun} />
        <path d={`M${x} ${y - 13}q4-10 14-8-2 10-14 8Z`} fill={C.mid} />
      </g>
    ))}
  </>
);

const Vancouver = () => (
  <>
    <rect width="600" height="400" fill={C.mist} />
    <circle cx="450" cy="92" r="38" fill={C.sun} />
    <path d="M0 240 96 120l70 70L270 70l104 110 72-62 154 130v60H0Z" fill={C.seaDark} />
    <path d="m96 120-34 42 22-4 16 14 30-18ZM270 70l-40 46 26-4 16 18 20-20 22 6ZM446 118l-34 30 26-2 12 12 30-14Z" fill="#fff" />
    <path d="M0 262q160-34 320-8t280-16v62H0Z" fill={C.green} />
    <g fill={C.mid}>
      <path d="M86 176h46v120H86ZM140 206h40v90h-40ZM430 190h44v106h-44ZM482 160h48v136h-48Z" />
    </g>
    <path d="M170 272h260l22 34H148Z" fill={C.stone} />
    <g fill="#fff">
      {repeat(5, (i) => <path key={i} d={`M${184 + i * 48} 274q18-16 20-66 6 50 32 66Z`} />)}
    </g>
    <g stroke={C.soft} strokeWidth="3">
      {repeat(5, (i) => <path key={i} d={`M${204 + i * 48} 210v62`} />)}
    </g>
    <path d="M148 304h304v12H148Z" fill={C.ink} />
    <rect y="314" width="600" height="86" fill={C.sea} />
    <path d="M80 336h90M240 332h120M190 356h90M330 358h130M470 338h80M250 380h100" stroke={C.mist} strokeWidth="5" strokeLinecap="round" opacity=".7" />
  </>
);

const Montreal = () => (
  <>
    <rect width="600" height="400" fill={C.dusk} />
    <path d="M0 276q120-150 300-136t300 120v140H0Z" fill={C.amber} />
    <g fill={C.clay}>
      {repeat(11, (i) => <circle key={i} cx={20 + i * 56} cy={262 + Math.abs(i - 5) * 9} r="34" />)}
    </g>
    <path d="M222 150h54v210h-54ZM324 150h54v210h-54Z" fill={C.stone} />
    <path d="M276 196h48v164h-48Z" fill="#d8d0bb" />
    <path d="M222 150v-22h10v10h12v-10h10v10h12v-10h10v22ZM324 150v-22h10v10h12v-10h10v10h12v-10h10v22ZM276 196l24-26 24 26Z" fill={C.stone} />
    <g fill={C.ink}>
      <path d="M238 210v-26q0-12 11-16 11 4 11 16v26ZM340 210v-26q0-12 11-16 11 4 11 16v26Z" />
      <path d="M238 286v-32q0-12 11-16 11 4 11 16v32ZM340 286v-32q0-12 11-16 11 4 11 16v32Z" />
      {repeat(3, (i) => <path key={i} d={`M${235 + i * 50} 360v-34q0-12 15-18 15 6 15 18v34Z`} />)}
    </g>
    <circle cx="300" cy="232" r="15" fill={C.sea} />
    <path d="M216 222h168v6H216ZM216 296h168v6H216Z" fill="#c4baa2" />
    <path d="M0 356h600v44H0Z" fill={C.deep} />
    {[[150, 1.1], [452, 1.2], [84, 0.8], [520, 0.8]].map(([x, size]) => (
      <g key={x} transform={`translate(${x} 362) scale(${size})`}>
        <path d="M-4-44h8V0h-8Z" fill="#8a4b26" />
        <circle cy="-62" r="32" fill={C.clayDark} />
      </g>
    ))}
  </>
);

const SCENES = {
  fuji: Fuji, tokyo: Tokyo, kyoto: Kyoto, osaka: Osaka, hiroshima: Hiroshima, fukuoka: Fukuoka, sapporo: Sapporo,
  seoul: Seoul, busan: Busan, jeju: Jeju, toronto: Toronto, vancouver: Vancouver, montreal: Montreal,
};

const CityArt = ({ scene, label, className, keepTop }) => {
  const Scene = SCENES[scene];
  return (
    <svg
      className={["city-art", className].filter(Boolean).join(" ")}
      viewBox="0 0 600 400"
      preserveAspectRatio={keepTop ? "xMidYMin slice" : "xMidYMid slice"}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <Scene />
    </svg>
  );
};

export default CityArt;
