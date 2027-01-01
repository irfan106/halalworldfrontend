import { addDay, addToDay, countPlaces, dateOfDay, fromShareText, getPlan, listsFor, moveInPlan, removeDay, removeFromDay, renamePlan, setPlan, setStart, toShareText } from "./tripPlan";
import { toDayId } from "./dayOptions";

const ramen = { id: "66093f53f0ba9b88a9b693a6", type: "restaurants", country: "jp", name: "Ramen" };
const mosque = { id: "osm-w123", type: "mosques", country: "sk", name: "Mosque" };
const grill = { id: "66093f53f0ba9b88a9b693a7", type: "restaurants", country: "cand", name: "Grill" };

beforeEach(() => setPlan({ name: "", start: "", days: [[]], places: {} }));

test("places go into days, and can be on more than one", () => {
  addDay();
  addToDay(0, ramen);
  addToDay(0, ramen);
  addToDay(0, mosque);
  addToDay(1, mosque);
  expect(getPlan().days).toEqual([[ramen.id, mosque.id], [mosque.id]]);
  expect(countPlaces(getPlan())).toBe(2);
  removeFromDay(0, ramen.id);
  expect(getPlan().places[ramen.id]).toBeUndefined();
  removeDay(0);
  removeDay(0);
  expect(getPlan().days).toEqual([[]]);
});

test("moving past the end of a day goes to the next one", () => {
  const days = [["a", "b"], ["c"]];
  expect(moveInPlan(days, 0, "a", 1)).toEqual([["b", "a"], ["c"]]);
  expect(moveInPlan(days, 0, "b", 1)).toEqual([["a"], ["b", "c"]]);
  expect(moveInPlan(days, 1, "c", -1)).toEqual([["a", "b", "c"], []]);
  expect(moveInPlan(days, 0, "a", -1)).toEqual(days);
  // It's there already, so it isn't there twice.
  expect(moveInPlan([["a"], ["b", "a"]], 0, "a", 1)).toEqual([[], ["a", "b"]]);
});

test("a shared link brings the same plan back", () => {
  addDay();
  addDay();
  addToDay(0, ramen);
  addToDay(0, mosque);
  addToDay(2, grill);
  renamePlan("Japan & Korea, 100% ~ #1");
  setStart("2027-03-05");
  const shared = fromShareText(`#${toShareText(getPlan())}`);
  expect(shared.name).toBe("Japan & Korea, 100% ~ #1");
  expect(shared.start).toBe("2027-03-05");
  expect(shared.days.map((day) => day.map(({ id }) => id))).toEqual([[ramen.id, mosque.id], [], [grill.id]]);
  expect(listsFor(shared)).toEqual([["restaurants", "jp"], ["restaurants", "cand"], ["mosques", "sk"]]);
});

test("a link that isn't ours is ignored, piece by piece", () => {
  expect(fromShareText("#restaurants")).toBeNull();
  expect(fromShareText("")).toBeNull();
  const odd = fromShareText("#days=rjabc.xx1.rj../../x.rj<script>.rjabc~&from=2027-02-31&name=" + "a".repeat(200));
  expect(odd.days).toEqual([[{ type: "restaurants", country: "jp", id: "abc" }], []]);
  expect(odd.start).toBe("");
  expect(odd.name).toHaveLength(60);
});

test("days count on from the first one, over the end of a month", () => {
  expect(toDayId(dateOfDay({ start: "2027-02-27" }, 2))).toBe("2027-03-01");
  expect(dateOfDay({ start: "" }, 2)).toBeNull();
});
