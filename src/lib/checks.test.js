import { addCheck, addToShopping, changeCheck, checkName, clearChecks, getShopping, isCorrection, makeCheck, removeFromShopping, setInBasket } from "./checks";
import { findSwap, SWAP_GROUPS, SWAPS } from "../data/swaps";

const stored = () => JSON.parse(localStorage.getItem("halalworld.checks"));
beforeEach(() => clearChecks());

test("keeps the last twelve products, newest first and each only once", () => {
  for (let i = 0; i < 14; i++) addCheck(makeCheck("product", { code: `${i}`, ingredients: "sugar" }, i));
  addCheck(makeCheck("product", { code: "5", ingredients: "salt" }, 20));
  expect(stored()).toHaveLength(12);
  expect(stored()[0]).toMatchObject({ id: "5", ingredients: "salt" });
  expect(stored().filter(({ id }) => id === "5")).toHaveLength(1);
});

test("a photo is never kept, only its text", () => {
  addCheck(makeCheck("photo", { photo: "data:image/jpeg;base64,AAAA", ingredients: "sugar" }, 1));
  expect(localStorage.getItem("halalworld.checks")).not.toContain("base64");
  expect(checkName(stored()[0])).toBe("Label you photographed");
});

test("a correction reaches the shopping list too", () => {
  const check = makeCheck("photo", { ingredients: "sugr" }, 1);
  addCheck(check);
  addToShopping({ ...check, name: "Biscuits" }, ["empty", "Nothing"]);
  setInBasket(check.id, true);
  changeCheck(check.id, { ingredients: "sugar" });
  expect(stored()[0].ingredients).toBe("sugar");
  expect(getShopping()).toEqual([expect.objectContaining({ name: "Biscuits", ingredients: "sugar", isInBasket: true })]);
  removeFromShopping(check.id);
  expect(getShopping()).toEqual([]);
});

test("every swap has a group, something to use and a source", () => {
  SWAPS.forEach(({ group, uses, watch, sources }) => {
    expect(SWAP_GROUPS.map(({ key }) => key)).toContain(group);
    expect(uses.length).toBeGreaterThan(0);
    expect(watch).toBeTruthy();
    sources.forEach(([, href]) => expect(href).toMatch(/^https:\/\//));
  });
  const ids = [...SWAPS, ...SWAP_GROUPS.map(({ key }) => ({ id: key }))].map(({ id }) => id);
  expect(new Set(ids).size).toBe(ids.length);
});

test("findings lead to the right swap", () => {
  const swap = (name) => findSwap("", name)?.id;
  expect(swap("Mirin (rice wine)")).toBe("mirin");
  expect(swap("Sake (rice wine)")).toBe("sake");
  expect(swap("Rice wine")).toBe("sake");
  expect(swap("Wine")).toBe("wine");
  expect(swap("Gelatin, source not given")).toBe("gelatin");
  expect(swap("Lard (pork fat)")).toBe("lard");
  expect(swap("Vinegar made from alcohol")).toBeUndefined();
});

test("another label pasted over this one isn't a correction", () => {
  expect(isCorrection("sugr, salt", "sugar, salt")).toBe(true);
  expect(isCorrection("sugar, salt", "sugar, salt, pork gelatin and more")).toBe(true);
  expect(isCorrection("sugar, salt, water", "pork, rice, wine")).toBe(false);
  expect(isCorrection("sugar, salt", "")).toBe(false);
});
