import { pickPlaces } from "./EatSection";

const place = (id, area, facts) => ({
  id, name: id, area, address: "", station: "", description: "", localName: "", image: "",
  facts: { certified: "unknown", pork: "no", alcohol: "no", prayerRoom: "unknown", muslimMenu: "unknown", ...facts },
});
const many = (count, facts) => Array.from({ length: count }, (_, i) => place(`${facts.certified}${i}`, `${facts.certified}${i}`, facts));
const ids = (places) => places.map(({ id }) => id);

test("suggests certified places when there are enough", () => {
  const picks = pickPlaces([...many(6, { certified: "no" }), ...many(5, { certified: "yes" })], [], 3);
  expect(picks).toHaveLength(4);
  expect(picks.every(({ facts }) => facts.certified === "yes")).toBe(true);
});

test("shows one place per area and never one that serves pork", () => {
  const picks = pickPlaces([place("a", "Tokyo"), place("b", "Tokyo"), place("c", "Osaka", { pork: "yes" })], [], 0);
  expect(picks).toHaveLength(1);
});

test("shows a different full set on the next day", () => {
  const places = many(9, { certified: "yes" });
  const [first, second, third] = [0, 1, 2].map((day) => ids(pickPlaces(places, [], day)));
  expect(second).toHaveLength(4);
  expect(first.some((id) => second.includes(id))).toBe(false);
  expect(third).toEqual(first);
});
