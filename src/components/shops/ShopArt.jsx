import React from "react";
import { findShopTypes } from "../../lib/shops";

// Our own drawing of a shop front. The goods in the window follow what the
// shop sells, and its id picks which ones, so a street of shops looks mixed.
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
  crust: "#cf9552",
  cream: "#fff6e0",
  white: "#fff",
  sea: "#2f7d86",
  seaDark: "#1f5f68",
  ink: "#1c2b23",
  pink: "#f6b9a6",
};

const bowlOf = (fill, shade) => (
  <>
    <path d="M5-24 25-62 45-24Z" fill={fill} />
    <path d="M25-62 45-24H31Z" fill={shade} />
    <path d="M2-26h46q-2 26-16 26H18Q4 0 2-26Z" fill={C.seaDark} />
  </>
);

const crate = (
  <>
    <path d="M0-26h50V0H0Z" fill={C.crust} />
    <path d="M0-15h50" stroke={C.brown} strokeWidth="3" />
  </>
);

// Each stands on y = 0 and is 50 wide and up to 80 high.
const GOODS = {
  steak: (
    <>
      <path d="M0-8h50l-5 8H5Z" fill={C.seaDark} />
      <path d="M4-20q-2-26 20-26 26 0 24 22-2 16-22 14Q6-8 4-20Z" fill={C.clay} />
      <path d="M8-20q-2-20 16-21 21 0 20 17" fill="none" stroke={C.cream} strokeWidth="4" strokeLinecap="round" />
      <circle cx="26" cy="-25" r="6" fill={C.cream} />
    </>
  ),
  sausages: (
    <>
      <path d="M10-84v12M25-84v12M40-84v12" stroke={C.ink} strokeWidth="2.5" />
      {[[4, 44, C.clay], [19, 54, C.brown], [34, 38, C.clay]].map(([x, height, fill]) => (
        <rect key={x} x={x} y="-74" width="12" height={height} rx="6" fill={fill} />
      ))}
    </>
  ),
  leg: (
    <>
      <path d="M0-8h50l-5 8H5Z" fill={C.seaDark} />
      <path d="m30-34 12-20" stroke={C.bread} strokeWidth="8" strokeLinecap="round" />
      <circle cx="40" cy="-57" r="5" fill={C.bread} />
      <circle cx="46" cy="-53" r="5" fill={C.bread} />
      <path d="M5-20q0-24 20-24 14 0 14 12Q38-8 20-8 6-8 5-20Z" fill={C.brown} />
      <path d="M12-22q2-13 13-14" fill="none" stroke={C.crust} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  chicken: (
    <>
      <path d="M0-8h50l-5 8H5Z" fill={C.seaDark} />
      <path d="M4-20q0-24 22-24 20 0 20 20 0 16-22 16Q6-8 4-20Z" fill={C.amber} />
      <path d="M30-12q-10-14 6-17 12 1 11 12L38-8Z" fill={C.crust} />
      <path d="m45-26 5-8" stroke={C.bread} strokeWidth="6" strokeLinecap="round" />
      <path d="M12-26q3-10 13-11" fill="none" stroke={C.bread} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  skewers: (
    <>
      {[10, 25, 40].map((x, row) => (
        <g key={x}>
          <path d={`M${x}-72V-6`} stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
          {[C.brown, C.clay, C.brown, C.mid].map((_, i, colors) => (
            <rect key={i} x={x - 6} y={-64 + i * 13} width="12" height="11" rx="4" fill={colors[(i + row) % 4]} />
          ))}
        </g>
      ))}
      <path d="M0-10h50l-4 10H4Z" fill={C.seaDark} />
    </>
  ),
  box: (
    <>
      <path d="M8-66h34V0H8Z" fill={C.sun} />
      <path d="M8-46h34v24H8Z" fill={C.clay} />
      <circle cx="25" cy="-34" r="7" fill={C.cream} />
    </>
  ),
  cans: (
    <>
      {[[1, 0, C.green], [26, 0, C.clay], [13, -31, C.sea]].map(([x, y, fill]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect y="-30" width="23" height="30" rx="3" fill={C.leaf} />
          <path d="M0-23h23v16H0Z" fill={fill} />
        </g>
      ))}
    </>
  ),
  bottle: (
    <>
      <path d="M19-74h12v14q9 5 9 16V0H10v-44q0-11 9-16Z" fill={C.amber} />
      <path d="M18-78h14v8H18Z" fill={C.deep} />
      <path d="M10-36h30v22H10Z" fill={C.cream} />
      <path d="M25-32q9 8 0 14-9-6 0-14Z" fill={C.green} />
    </>
  ),
  carton: (
    <>
      <path d="M9-52h32V0H9Z" fill={C.white} />
      <path d="m9-52 7-16h18l7 16Z" fill={C.sea} />
      <path d="M9-28q8-8 16 0t16 0V0H9Z" fill={C.sea} />
    </>
  ),
  jar: (
    <>
      <path d="M12-58h26v9H12Z" fill={C.brown} />
      <rect x="7" y="-50" width="36" height="50" rx="8" fill={C.amber} />
      <path d="M7-35h36v18H7Z" fill={C.cream} />
      <path d="M15-26h20" stroke={C.brown} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  sack: (
    <>
      <path d="M6-46q19-10 38 0 8 24 2 46H4q-6-22 2-46Z" fill={C.bread} />
      <path d="M6-46q4-14 19-14t19 14q-19 9-38 0Z" fill={C.white} />
      <path d="M25-36q14 12 0 26-14-14 0-26Z" fill={C.green} />
    </>
  ),
  apples: (
    <>
      {[[10, -31], [25, -33], [40, -31], [18, -44], [33, -44]].map(([cx, cy], i) => (
        <circle key={cx} cx={cx} cy={cy} r="9" fill={i % 2 ? C.leaf : C.clay} />
      ))}
      {crate}
    </>
  ),
  bananas: (
    <>
      <path d="M6-28q2-30 26-38 6 22-10 38ZM20-28q18-12 14-38 16 14 8 38Z" fill={C.sun} />
      <path d="m31-68 6-1v8h-6Z" fill={C.brown} />
      {crate}
    </>
  ),
  carrots: (
    <>
      {[9, 25, 41].map((x) => (
        <g key={x}>
          <path d={`M${x}-40q-10-10-5-20 5 4 5 12 0-10 5-14 5 12-5 22Z`} fill={C.mid} />
          <path d={`M${x - 7}-40h14l-5 20h-4Z`} fill={C.amber} />
        </g>
      ))}
      {crate}
    </>
  ),
  melon: (
    <>
      <path d="M0-30h50A25 27 0 0 1 0-30Z" fill={C.green} />
      <path d="M4-30h42a21 22 0 0 1-42 0Z" fill={C.cream} />
      <path d="M7-30h36a18 18 0 0 1-36 0Z" fill={C.clay} />
      <path d="M17-24v4M25-22v5M33-24v4" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  cheese: (
    <>
      <path d="M1-26 38-46q11 6 11 20Z" fill={C.cream} />
      <path d="M1-26h48V0H1Z" fill={C.sun} />
      <circle cx="14" cy="-13" r="5" fill={C.amber} />
      <circle cx="32" cy="-17" r="4" fill={C.amber} />
      <circle cx="40" cy="-7" r="3" fill={C.amber} />
    </>
  ),
  olives: (
    <>
      {[[11, -28], [24, -31], [38, -28], [17, -38], [31, -39]].map(([cx, cy], i) => (
        <circle key={cx} cx={cx} cy={cy} r="8" fill={i % 2 ? C.deep : C.mid} />
      ))}
      <path d="M1-26h48q-2 26-16 26H17Q3 0 1-26Z" fill={C.clay} />
    </>
  ),
  turmeric: bowlOf(C.sun, C.amber),
  chilli: bowlOf(C.clay, "#a83822"),
  cardamom: bowlOf(C.leaf, C.mid),
  loaf: (
    <>
      <path d="M2-32q0-14 14-14h20q12 0 12 14 0 7-5 9V0H7v-23q-5-2-5-9Z" fill={C.brown} />
      <path d="M8-32q0-8 8-8h18q8 0 8 8 0 5-5 6v20H13v-20q-5-1-5-6Z" fill={C.bread} />
    </>
  ),
  croissant: (
    <>
      <path d="M1-6Q2-40 25-40T49-6q-9 6-14-3-10-9-20 0-5 9-14 3Z" fill={C.amber} />
      <path d="m17-38 3 24M33-38l-3 24M7-24l9 12M43-24l-9 12" stroke={C.brown} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  baguettes: (
    <>
      <path d="m10-24-5-44q5-9 10 0l5 44ZM21-24v-50q5-8 10 0v50ZM31-24l5-44q6-8 10 1l-5 43Z" fill={C.crust} />
      <path d="m9-56 6 5M23-62l6 5M37-56l6 5M23-46l6 5" stroke={C.bread} strokeWidth="3" strokeLinecap="round" />
      <path d="M4-30h42L41 0H9Z" fill={C.brown} />
    </>
  ),
};

// A full basket stands for a whole supermarket in the picker.
const BASKET = (
  <>
    <path d="M10-34v-20h12v20Z" fill={C.sun} />
    <path d="M27-34v-22l3-5h3l3 5v22Z" fill={C.clay} />
    <circle cx="42" cy="-36" r="7" fill={C.leaf} />
    <path d="M7-32Q8-66 25-66t18 34" fill="none" stroke={C.deep} strokeWidth="3.5" />
    <path d="M-2-34h54L45 0H5Z" fill={C.green} />
    <path d="M12-25l2 17M25-25v17M38-25l-2 17" stroke={C.leaf} strokeWidth="3" strokeLinecap="round" />
  </>
);

const PANTRY = ["sack", "cans", "bottle", "box", "jar", "carton"];
// The first of each is what the kind is best known for.
const WINDOWS = {
  meat: ["steak", "sausages", "leg", "chicken", "skewers"],
  supermarket: ["box", "apples", "cans", "bottle", "carton", "sack", "bananas"],
  grocery: ["sack", "bananas", "jar", "cans", "turmeric", "bottle"],
  spice: ["turmeric", "chilli", "cardamom"],
  produce: ["apples", "carrots", "melon", "bananas"],
  deli: ["cheese", "olives", "loaf"],
  bakery: ["loaf", "croissant", "baguettes"],
};

const LOOKS = [
  { awning: C.green, wall: "#dcebe2" },
  { awning: C.clay, wall: "#f6d9cd" },
  { awning: C.seaDark, wall: "#cfe6ea" },
  { awning: C.sun, wall: "#fbe9b7" },
];
const PICKER_LOOK = { meat: 1, supermarket: 0, grocery: 2, spice: 3, produce: 0, deli: 1, bakery: 3 };

export const shopBackdrop = (type) => LOOKS[PICKER_LOOK[type]].wall;

// One item on its own, for the picker.
export const GoodsArt = ({ type }) => (
  <svg viewBox="-7 -68 64 72" aria-hidden="true">{type === "supermarket" ? BASKET : GOODS[WINDOWS[type][0]]}</svg>
);

// The same id always gives the same numbers.
const seededBy = (id) => {
  let seed = [...String(id)].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
  return (limit) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * limit);
  };
};

const SLOTS = 5;
const pickGoods = (shop, random) => {
  const draw = (pool, count) => {
    const left = [...pool];
    return Array.from({ length: Math.min(count, left.length) }, () => left.splice(random(left.length), 1)[0]);
  };
  const own = [...new Set(findShopTypes(shop).flatMap((type) => WINDOWS[type]))];
  const goods = draw(own, SLOTS);
  const rest = PANTRY.filter((item) => !goods.includes(item));
  return draw([...goods, ...draw(rest, SLOTS - goods.length)], SLOTS);
};

const STRIPES = 11;
const WIDTH = 374;
const stripe = WIDTH / STRIPES;

const ShopArt = ({ shop }) => {
  const random = seededBy(shop.id);
  const { awning, wall } = LOOKS[random(LOOKS.length)];
  return (
    <svg className="shop-art" viewBox={`0 0 ${WIDTH} 164`} aria-hidden="true">
      <path d={`M0 0h${WIDTH}v164H0Z`} fill={wall} />
      <path d="M22 0h330v164H22Z" fill={C.white} opacity=".6" />
      {pickGoods(shop, random).map((item, index) => (
        <g key={item} transform={`translate(${38 + index * 62} 148)`}>{GOODS[item]}</g>
      ))}
      <path d={`M0 148h${WIDTH}v16H0Z`} fill={C.brown} />
      {Array.from({ length: STRIPES }, (_, index) => (
        <path
          key={index}
          d={`M${index * stripe} 0h${stripe}v30a${stripe / 2} ${stripe / 2} 0 0 1-${stripe} 0Z`}
          fill={index % 2 ? C.cream : awning}
        />
      ))}
    </svg>
  );
};

export default ShopArt;
