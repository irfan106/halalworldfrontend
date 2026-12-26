import fixes from "../data/listing-fixes.json";
import { describeBranch, needsBranchText } from "./pageMeta";
import { copyOf, isClosed, tidyPlaces } from "./placeExtras";
import { describeFact, FACTS, isSuggestable, toPlace } from "./places";

const facts = { certified: "unknown", pork: "unknown", alcohol: "unknown", muslimMenu: "unknown", prayerRoom: "unknown" };
const place = (id, over = {}) => ({
  ...toPlace({ _id: id, name: "Ali", prefecture: "Tokyo", location: "1-2, Ueno, Taito-ku, Tokyo" }, "restaurants", "jp"),
  hours: null,
  ...over,
  facts: { ...facts, ...over.facts },
});

test("joins two copies of one restaurant, and trusts neither where they disagree", () => {
  const [copy, kept] = Object.entries(fixes.copies).find(([, id]) => !(id in fixes.closed));
  const { places } = tidyPlaces([
    place(copy, { website: "https://example.com", facts: { pork: "no", alcohol: "yes" } }),
    place(kept, { facts: { certified: "yes", alcohol: "no" } }),
  ]);
  expect(places).toHaveLength(1);
  expect(places[0]).toMatchObject({ id: kept, website: "https://example.com", facts: { certified: "yes", pork: "no", alcohol: "mixed" } });
  const alcohol = FACTS.find(({ key }) => key === "alcohol");
  expect(describeFact(places[0], alcohol)).toEqual(["Ask first, sources disagree", "unknown"]);
});

test("every copy points to a listing that is not a copy itself", () => {
  Object.values(fixes.copies).forEach((id) => expect(copyOf(id)).toBeUndefined());
});

test("keeps a copy when the listing it points to is missing", () => {
  const [copy] = Object.keys(fixes.copies);
  expect(tidyPlaces([place(copy)]).places.map(({ id }) => id)).toEqual([copy]);
});

test("doesn't suggest a place when sources disagree about pork", () => {
  expect(isSuggestable(place("a", { facts: { certified: "yes", pork: "mixed" } }))).toBe(false);
});

test("sets closed places apart", () => {
  const shut = place("a", { description: "Ramen. (Permanently Closed)" });
  expect(isClosed(shut)).toBe(true);
  expect(tidyPlaces([shut, place("b")])).toMatchObject({ places: [{ id: "b" }], closed: [{ id: "a" }] });
});

test("describes a branch with only what is known", () => {
  const { places } = tidyPlaces([
    place("a", { description: "A kebab chain.", facts: { pork: "no", alcohol: "no", prayerRoom: "yes" } }),
    place("b", { description: "A kebab chain." }),
    place("c", { description: "Its own text." }),
  ]);
  expect(places.map(needsBranchText)).toEqual([true, true, false]);
  expect(describeBranch(places[0])).toBe("Ali is a restaurant at 1-2, Ueno, Taito-ku, Tokyo. It serves no pork and no alcohol. It has a prayer room.");
  expect(describeBranch(places[1])).toBe("Ali is a restaurant at 1-2, Ueno, Taito-ku, Tokyo.");
});
