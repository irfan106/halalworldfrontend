import { expandNumber } from "./additives";

// Everyday label names that differ from the names in the database.
const LABEL_NAMES = {
  gelatin: "441",
  gelatine: "441",
  gélatine: "441",
  lécithine: "322",
  lécithines: "322",
  lecithins: "322",
  "mono- et diglycérides": "471",
  "mono et diglycérides": "471",
  glycérine: "422",
  carmins: "120",
  cochenille: "120",
  lecithin: "322",
  "mono- and diglycerides": "471",
  "mono and diglycerides": "471",
  monoglycerides: "471",
  diglycerides: "471",
  glycerin: "422",
  glycerine: "422",
  glycerol: "422",
  msg: "621",
  carmine: "120",
  cochineal: "120",
  "l-cysteine": "920",
  datem: "472",
  stevia: "960",
  "cellulose gum": "466",
  "ammonium bicarbonate": "503",
  "sodium bicarbonate": "500",
  "gum arabic": "414",
  "xanthan gum": "415",
  // Malay and Indonesian
  lesitin: "322",
  gliserin: "422",
  gliserol: "422",
  monogliserida: "471",
  digliserida: "471",
  "mono dan digliserida": "471",
  "mono- dan digliserida": "471",
  "mono dan digliserid": "471",
  karmin: "120",
  kokineal: "120",
  sistein: "920",
  "l-sistein": "920",
  syelek: "904",
  "magnesium stearat": "470b",
  "dinatrium inosinat": "631",
  "dinatrium 5'-inosinat": "631",
  "dinatrium ribonukleotida": "635",
  "dinatrium 5'-ribonukleotida": "635",
  "propilen glikol": "1520",
};

// Gelatine is INS 428 outside Europe, and talc and magnesium silicate share 553.
const SAME_NUMBER = { 428: "441", 553: "553a" };

export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const buildAdditiveIndex = (additives) => {
  const byNumber = new Map();
  const byName = new Map();
  additives.forEach((additive) => {
    expandNumber(additive.number).forEach((key) => {
      if (!byNumber.has(key)) byNumber.set(key, additive);
    });
    additive.name.split(" / ").forEach((name) => {
      const key = name.toLowerCase().trim();
      if (key.length >= 6 && !byName.has(key)) byName.set(key, additive);
    });
  });
  Object.entries(SAME_NUMBER).forEach(([number, known]) => {
    if (byNumber.has(known) && !byNumber.has(number)) byNumber.set(number, byNumber.get(known));
  });
  Object.entries(LABEL_NAMES).forEach(([name, number]) => {
    if (byNumber.has(number)) byName.set(name, byNumber.get(number));
  });

  const names = [...byName.keys()].sort((a, b) => b.length - a.length);
  const namePattern = names.length
    ? new RegExp(`(^|[^\\p{L}\\d-])(${names.map(escapeRegex).join("|")})(?![\\p{L}\\d-])`, "giu")
    : null;
  return { byNumber, byName, namePattern };
};

export const findByNumber = (index, number) => {
  const key = number.toLowerCase();
  return index.byNumber.get(key) || index.byNumber.get(key.replace(/[a-z]+$/, ""));
};
