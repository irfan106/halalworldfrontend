// Looks up a barcode in Open Food Facts, a free database that volunteers fill in.
import { joinLines } from "./labelText";

const PRODUCTS = "https://world.openfoodfacts.org/api/v2/product/";
// The languages the checker reads.
const LANGUAGES = ["ja", "ko", "en", "fr"];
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
  // What a Japanese or Korean packet says itself beats someone's translation.
  const local = /^4[59]\d{6}(\d{5})?$/.test(raw.code) ? "ja" : /^880\d{10}$/.test(raw.code) ? "ko" : "";
  const inLanguage = [local, raw.lang, ...LANGUAGES]
    .filter((language) => LANGUAGES.includes(language))
    .map((language) => raw[`ingredients_text_${language}`])
    .find((text) => text?.trim());
  return {
    code: raw.code,
    name: (raw.product_name || raw.product_name_en || "").trim(),
    brand: (raw.brands || "").split(",")[0].trim(),
    image: raw.image_front_small_url || "",
    ingredients: joinLines(inLanguage || raw.ingredients_text || ""),
    updated: raw.last_modified_t
      ? new Date(raw.last_modified_t * 1000).toLocaleDateString("en-GB", { month: "long", year: "numeric" })
      : "",
    link: `https://world.openfoodfacts.org/product/${raw.code}`,
  };
};

// The product, or null when nobody has added it.
export const lookUpProduct = async (code) => {
  const response = await fetch(`${PRODUCTS}${code}?fields=${FIELDS}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Open Food Facts answered ${response.status}`);
  const { status, product } = await response.json();
  return status && product ? toProduct({ ...product, code }) : null;
};
