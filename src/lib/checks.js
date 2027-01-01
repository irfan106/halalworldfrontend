// The products a visitor checked and the ones on their shopping list, kept in
// this browser. Only the ingredients are kept: the answer is worked out again
// each time, so it follows our list when that changes.
import { createStore } from "./createStore";

const CHECKS_LIMIT = 12;
const SHOPPING_LIMIT = 100;
const checks = createStore("halalworld.checks", []);
const shopping = createStore("halalworld.shopping", []);

// kind says where the ingredients came from: "product", "photo" or "typed".
export const makeCheck = (kind, { code = "", name = "", brand = "", image = "", ingredients, link = "", updated = "", source = "" }, now = Date.now()) => ({
  id: code || `${kind}-${now}`,
  kind,
  code,
  name,
  brand,
  image,
  ingredients,
  link,
  updated,
  source,
  checkedAt: now,
});

const putFirst = (list, item, limit) => [item, ...list.filter(({ id }) => id !== item.id)].slice(0, limit);

export const addCheck = (check) => checks.set((list) => putFirst(list, check, CHECKS_LIMIT));

// The visitor corrected the text, or gave it a name.
export const changeCheck = (id, changes) => {
  const change = (list) => list.map((item) => (item.id === id ? { ...item, ...changes } : item));
  [checks, shopping].forEach((store) => store.get().some((item) => item.id === id) && store.set(change));
};

export const clearChecks = () => checks.set([]);
export const useChecks = checks.useValue;

// The answer is stored too, for a shop without a signal.
export const addToShopping = (check, [tone, headline]) =>
  shopping.set((list) => putFirst(list, { ...check, answer: [tone, headline], isInBasket: false }, SHOPPING_LIMIT));

export const setInBasket = (id, isInBasket) =>
  shopping.set((list) => list.map((item) => (item.id === id ? { ...item, isInBasket } : item)));

export const removeFromShopping = (id) => shopping.set((list) => list.filter((item) => item.id !== id));
export const restoreShopping = (list) => shopping.set(list);
export const getShopping = shopping.get;
export const useShopping = shopping.useValue;

// Pasting another packet over this one isn't a correction. Then the kept product
// must stay as it was. An edit counts as one when half the text is still there.
export const isCorrection = (before, after) => {
  if (!after.trim()) return false;
  const shorter = Math.min(before.length, after.length);
  let start = 0;
  while (start < shorter && before[start] === after[start]) start++;
  let end = 0;
  while (end < shorter - start && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;
  return start + end >= before.length / 2;
};

const KIND_NAMES = { photo: "Label you photographed", typed: "Label you typed in" };
export const checkName = ({ kind, name, code }) => name || KIND_NAMES[kind] || `Barcode ${code}`;

export const checkDate = ({ checkedAt }) =>
  new Date(checkedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
