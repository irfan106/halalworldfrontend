import { FOODS } from "./food";
import { PRAYER_KINDS } from "./prayerPlaces";
import { SHOP_TYPES } from "./shops";
import { usualFoods, usualPrayerPlaces, usualShops } from "./usualKinds";

const keys = (kinds) => kinds.map(({ key }) => key);

test("every usual kind exists, so none goes missing while a list loads", () => {
  expect(usualFoods(FOODS, "jp")).toHaveLength(10);
  expect(keys(usualFoods(FOODS, "sk"))).toContain("korean");
  expect(usualFoods(FOODS, "cand")).toHaveLength(8);
  expect(usualPrayerPlaces(PRAYER_KINDS, "jp")).toHaveLength(7);
  expect(usualPrayerPlaces(PRAYER_KINDS, "sk")).toHaveLength(9);
  expect(usualShops(SHOP_TYPES, "jp")).toHaveLength(3);
  expect(usualShops(SHOP_TYPES, "cand")).toHaveLength(5);
});

test("no pictures where the finished page has none", () => {
  expect(usualPrayerPlaces(PRAYER_KINDS, "cand")).toEqual([]);
  expect(usualPrayerPlaces(PRAYER_KINDS, "jp", "Kyoto")).toEqual([]);
  expect(usualShops(SHOP_TYPES, "sk")).toEqual([]);
});
