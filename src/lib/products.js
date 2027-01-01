// Looks up a barcode in Open Food Facts, a free database that volunteers fill
// in. Korean products it has no ingredients for are also looked up in the open
// data of Korea's food ministry, through our server.
import { KOREA_PRODUCT_URL } from "./api";
import { joinLines } from "./labelText";

const PRODUCTS = "https://world.openfoodfacts.org/api/v2/product/";
export const SOURCES = {
  off: "Open Food Facts",
  korea: "Korea's Ministry of Food and Drug Safety",
};
const KOREA_LINK = "https://www.foodsafetykorea.go.kr";
const monthOf = (date) => new Date(date).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
// The languages the checker reads.
const LANGUAGES = ["ja", "ko", "zh", "th", "ms", "id", "en", "fr"];
// Where a barcode was given out, and the language of packets sold there.
const LOCAL_LANGUAGES = [
  [/^4[59]\d{6}(\d{5})?$/, "ja"], [/^880\d{10}$/, "ko"], [/^(69\d|471|489)\d{10}$/, "zh"],
  [/^885\d{10}$/, "th"], [/^955\d{10}$/, "ms"], [/^899\d{10}$/, "id"],
];
const FIELDS = [
  "code", "lang", "product_name", "product_name_en", "brands", "image_front_small_url", "last_modified_t",
  "ingredients_text", ...LANGUAGES.map((language) => `ingredients_text_${language}`),
].join(",");

// The last digit of a barcode is worked out from the others, so a misread shows.
export const isBarcode = (code) => {
  if (!/^(\d{8}|\d{12,14})$/.test(code)) return false;
  const digits = [...code].map(Number).reverse();
  return digits.reduce((sum, digit, position) => sum + digit * (position % 2 ? 3 : 1), 0) % 10 === 0;
};

// Small cans in Canada have a short code that stands for a 12-digit one.
export const expandShortCode = (code) => {
  const [system, a, b, c, d, e, last, check] = code;
  const middle =
    last < "3" ? `${a}${b}${last}0000${c}${d}${e}`
    : last === "3" ? `${a}${b}${c}00000${d}${e}`
    : last === "4" ? `${a}${b}${c}${d}00000${e}`
    : `${a}${b}${c}${d}${e}0000${last}`;
  return system + middle + check;
};

export const toProduct = (raw) => {
  // What the packet says itself beats someone's translation.
  const [, local] = LOCAL_LANGUAGES.find(([pattern]) => pattern.test(raw.code)) || [];
  const inLanguage = [local, raw.lang, ...LANGUAGES]
    .filter((language) => LANGUAGES.includes(language))
    .map((language) => raw[`ingredients_text_${language}`])
    .find((text) => text?.trim());
  return {
    code: raw.code,
    name: (raw.product_name || raw.product_name_en || "").trim(),
    brand: (raw.brands || "").split(",")[0].trim(),
    image: raw.image_front_small_url || "",
    // They put _allergens_ between underscores.
    ingredients: joinLines(inLanguage || raw.ingredients_text || "").replace(/_/g, ""),
    updated: raw.last_modified_t ? monthOf(raw.last_modified_t * 1000) : "",
    source: "off",
    link: `https://world.openfoodfacts.org/product/${raw.code}`,
  };
};

// What the maker reported to the ministry. Never a reason to fail: without it
// the visitor still sees what Open Food Facts has.
const lookUpInKorea = async (code) => {
  if (!/^880\d{10}$/.test(code)) return null;
  try {
    const response = await fetch(`${KOREA_PRODUCT_URL}?code=${code}`);
    if (!response.ok) return null;
    const { name, brand, ingredients, updated } = await response.json();
    return ingredients
      ? { code, name, brand, image: "", ingredients, updated: updated ? monthOf(updated) : "", link: KOREA_LINK, source: "korea" }
      : null;
  } catch {
    return null;
  }
};

const lookUpInOpenFoodFacts = async (code) => {
  const response = await fetch(`${PRODUCTS}${code}?fields=${FIELDS}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Open Food Facts answered ${response.status}`);
  const { status, product } = await response.json();
  return status && product ? toProduct({ ...product, code }) : null;
};

// The product, or null when neither list has it.
export const lookUpProduct = async (code) => {
  const product = await lookUpInOpenFoodFacts(code);
  if (product?.ingredients) return product;
  const korean = await lookUpInKorea(code);
  if (!korean) return product;
  return { ...korean, name: product?.name || korean.name, brand: product?.brand || korean.brand, image: product?.image || "" };
};
