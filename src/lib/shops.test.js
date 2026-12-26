import shops from "../data/shops.json";
import { countProvinces, countShopTypes, filterShops, findShopTypes } from "./shops";

const shop = (name, kind, area = "Ajax, Ontario", more = {}) => ({ name, kind, area, country: "cand", ...more });
const names = (list) => list.map(({ name }) => name);

test("reads what a shop sells from its kind and its name", () => {
  expect(findShopTypes(shop("Noor", "Butcher"))).toEqual(["meat"]);
  expect(findShopTypes(shop("Pak Halal Meat and Grocery", "Greengrocer"))).toEqual(["meat", "produce"]);
  expect(findShopTypes(shop("Boucherie Zakiya", "Deli"))).toEqual(["meat", "deli"]);
  expect(findShopTypes(shop("Delicious Mart", "Supermarket"))).toEqual(["supermarket"]);
});

test("filters by words, province and type", () => {
  const list = [shop("Zam", "Butcher"), shop("Asya", "Supermarket", "Calgary, Alberta"), shop("Baraka", "Butcher", "Calgary, Alberta")];
  expect(names(filterShops(list, {}))).toEqual(["Zam", "Asya", "Baraka"]);
  expect(names(filterShops(list, { sort: "name" }))).toEqual(["Asya", "Baraka", "Zam"]);
  expect(names(filterShops(list, { area: "Alberta", type: "meat" }))).toEqual(["Baraka"]);
  expect(names(filterShops(list, { query: "calgary super" }))).toEqual(["Asya"]);
  expect(countProvinces(list)).toEqual([["Alberta", 2], ["Ontario", 1]]);
});

test("open now leaves out closed shops and shops without hours", () => {
  const hours = Array(7).fill([[600, 1200]]);
  const list = [shop("Open", "Butcher", undefined, { hours }), shop("Unknown", "Butcher")];
  const at = (time) => names(filterShops(list, { openNow: true }, new Date(time)));
  expect(at("2026-12-23T17:00:00Z")).toEqual(["Open"]);
  expect(at("2026-12-23T07:00:00Z")).toEqual([]);
});

test("every listed shop has a type and is in the right country", () => {
  expect(shops.filter((item) => findShopTypes(item).length === 0)).toEqual([]);
  expect(shops.filter(({ area }) => /Michigan/.test(area))).toEqual([]);
  expect(countShopTypes(shops).every(({ count }) => count > 0)).toBe(true);
});
