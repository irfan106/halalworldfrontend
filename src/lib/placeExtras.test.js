import fixes from "../data/listing-fixes.json";
import { describeBranch, needsBranchText } from "./pageMeta";
import { copyOf } from "./copies";
import { addExtras, fromOpenStreetMap, isClosed, tidyPlaces } from "./placeExtras";
import { describeFact, FACTS, isSuggestable } from "./places";
import { toPlace } from "./readPlace";
import { prayerKind } from "./prayerPlaces";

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

test("a place from OpenStreetMap never counts as certified", () => {
  const row = {
    _id: "osm-n1", name: "Damascus Grill", prefecture: "Ontario", location: "1 King Street, London, ON",
    cuisine: "syrian", coords: [42.98, -81.25],
  };
  const found = fromOpenStreetMap(row, "restaurants", "cand");
  expect(Object.values(found.facts)).toEqual(["unknown", "unknown", "unknown", "unknown", "unknown"]);
  expect(found.description).toMatch(/^OpenStreetMap says/);
  expect(found.foods[0].label).toBe("Middle Eastern food");
  expect(isSuggestable(found)).toBe(false);
  expect(fromOpenStreetMap({ ...row, allHalal: true }, "restaurants", "cand").facts).toMatchObject({ certified: "unknown", pork: "no" });
  // Saved places are looked up again, and these must keep their own details.
  expect(addExtras(found, { coords: {}, hours: {}, hoursFrom: {}, local: {} }).coords).toEqual({ lat: 42.98, lng: -81.25 });
});

test("a place of worship without a telling name is a mosque", () => {
  const row = { _id: "osm-n2", name: "Al Aman", prefecture: "Quebec", location: "Laval, QC", coords: [45.5, -73.7] };
  expect(prayerKind(fromOpenStreetMap(row, "mosques", "cand")).key).toBe("mosque");
  expect(prayerKind({ name: "Al Aman" }).key).toBe("other");
});

test("adds a phone and website only where the listing has none", () => {
  const more = { coords: {}, hours: {}, hoursFrom: {}, local: {}, phones: { a: "03-1111-1111", b: "03-2222-2222" }, websites: { a: "https://a.example" } };
  expect(addExtras(place("a"), more)).toMatchObject({ phone: "03-1111-1111", website: "https://a.example" });
  expect(addExtras(place("b", { phone: "03-3333-3333" }), more)).toMatchObject({ phone: "03-3333-3333", website: "" });
});

test("says so when only the name says halal", () => {
  const row = { _id: "osm-n3", name: "Osaka Halal Restaurant", prefecture: "Osaka", location: "Osaka", coords: [34.7, 135.4], byName: true };
  expect(fromOpenStreetMap(row, "restaurants", "jp").description).toMatch(/^It has halal in its name/);
});

test("a description from another place is replaced", () => {
  const [[id, text]] = Object.entries(fixes.descriptions);
  const fixed = toPlace({ _id: id, name: "Sushiken Asakusa", description: "Doner kebab sandwich" }, "restaurants", "jp");
  expect(fixed.description).toBe(text);
  expect(fixed.foods.map(({ key }) => key)).toEqual(["sushi"]);
});
