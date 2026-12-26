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

const SCENES = { fuji: Fuji, tokyo: Tokyo, kyoto: Kyoto, osaka: Osaka, seoul: Seoul, busan: Busan, toronto: Toronto };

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
