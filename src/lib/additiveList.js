// The API's records with our corrections and the numbers it lacks. The site
// and scripts/create-pages.js both use this, so their answers can't differ.
import { mergeAdditives, toAdditive } from "./additives";
import CHECKED from "../data/additives.json";

const { added, corrected, notApprovedInUk, removed } = CHECKED;

const number = (additive) => parseInt(additive.number, 10);

export const listAdditives = (rows) => {
  const fromApi = mergeAdditives(rows.map(toAdditive)).filter(({ code }) => !removed[code]);
  const known = new Set(fromApi.map(({ code }) => code));
  const extra = added
    .filter(({ code }) => !known.has(code))
    .map((additive) => ({ id: additive.code, number: additive.code.slice(1), note: "", type: "", ...additive }));
  return [...fromApi, ...extra]
    .map((additive) => ({
      ...additive,
      ...corrected[additive.code],
      ...(notApprovedInUk.includes(additive.code) && { notApprovedInUk: true }),
    }))
    .sort((a, b) => number(a) - number(b) || a.number.localeCompare(b.number));
};
