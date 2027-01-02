import { describeOpening } from "./hours";
import { chooseQuery, toSearchText, toWords } from "./search";
import { t } from "./i18n";

// OpenStreetMap gives each shop one kind, but many sell more than that kind
// says, and their name tells: "Noor Halal Meat & Grocers".
export const SHOP_TYPES = [
  { key: "meat", label: t("Halal meat"), kinds: ["Butcher"], name: /\b(meats?|meatland|butchers?|bouch\w+|viandes?|abattoir)\b/i },
  { key: "supermarket", label: t("Supermarkets"), kinds: ["Supermarket"] },
  { key: "grocery", label: t("Small groceries"), kinds: ["Grocery", "Food shop"] },
  { key: "spice", label: t("Spices"), kinds: ["Spice shop"], name: /\b(spices?|masala)\b/i },
  { key: "produce", label: t("Fruit and veg"), kinds: ["Greengrocer"] },
  { key: "deli", label: t("Deli"), kinds: ["Deli"], name: /\bdeli\b/i },
  { key: "bakery", label: t("Bakery"), kinds: ["Bakery"], name: /\bbakery\b/i },
];

export const findShopTypes = ({ kind, name }) =>
  SHOP_TYPES.filter((type) => type.kinds.includes(kind) || type.name?.test(name)).map(({ key }) => key);

export const countShopTypes = (shops) =>
  SHOP_TYPES.map(({ key, label }) => ({
    key,
    label,
    count: shops.filter((shop) => findShopTypes(shop).includes(key)).length,
  }));

// "Ajax, Ontario" is in Ontario.
export const provinceOf = ({ area = "" }) => area.split(", ").pop();

export const countProvinces = (shops) => {
  const counts = new Map();
  shops.forEach((shop) => {
    const province = provinceOf(shop);
    if (province) counts.set(province, (counts.get(province) || 0) + 1);
  });
  return [...counts].sort((a, b) => a[0].localeCompare(b[0]));
};

const byName = (a, b) => a.name.localeCompare(b.name);
const byCity = (a, b) => (a.area || "~").localeCompare(b.area || "~") || byName(a, b);

const shopText = (shop) =>
  toSearchText([shop.name, shop.localName, shop.address, shop.area, shop.kind, "halal shop store"].filter(Boolean).join(" \n "));

const lists = new WeakMap();
export const shopTexts = (shops) => {
  if (!lists.has(shops)) lists.set(shops, shops.map(shopText));
  return lists.get(shops);
};

export const filterShops = (shops, { query = "", area = "", type = "", openNow = false, sort = "city" }, now) => {
  const words = toWords(query);
  return shops
    .filter((shop) => {
      if (area && provinceOf(shop) !== area) return false;
      if (type && !findShopTypes(shop).includes(type)) return false;
      if (openNow && !describeOpening(shop, now)?.open) return false;
      const text = words.length > 0 ? shopText(shop) : "";
      return words.every((word) => text.includes(word));
    })
    .sort(sort === "name" ? byName : byCity);
};

export const checkShopQuery = (shops, query) =>
  chooseQuery(query, shopTexts(shops), (text) => filterShops(shops, { query: text }).length);

export const shopMapsUrl = (shop) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.name} ${shop.lat},${shop.lng}`)}`;
