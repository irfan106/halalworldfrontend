import { toPlace } from "./readPlace";
import { applyUpdates, describeChecked, NO_UPDATES, updatePlace } from "./updates";

const ID = "66093f53f0ba9b88a9b69588";
const OTHER = "66093f53f0ba9b88a9b69589";
const make = (id, more) => toPlace({ _id: id, name: "Zicon", prefecture: "Hiroshima", location: "1 Street, Hiroshima", pork: "Yes", ...more }, "restaurants", "jp");
const lists = () => ({ places: [make(ID), make(OTHER)], closed: [] });
const apply = (changes, confirmed = {}, given = lists()) => applyUpdates(given, { changes, confirmed }, "restaurants", "jp");

test("nothing changes without corrections", () => {
  expect(applyUpdates(lists(), NO_UPDATES, "restaurants", "jp")).toEqual(lists());
});

test("a correction replaces only what it names", () => {
  const { places } = apply({ [ID]: { type: "restaurants", country: "jp", set: { pork: "no", phone: "1", coords: [1, 2] }, checkedOn: "2027-01-03" } });
  expect(places[0]).toMatchObject({ name: "Zicon", phone: "1", coords: { lat: 1, lng: 2 }, checkedOn: "2027-01-03" });
  expect(places[0].facts).toMatchObject({ pork: "no", alcohol: "unknown" });
  expect(places[1].facts.pork).toBe("yes");
});

test("closed and hidden places leave the list, and can come back", () => {
  const { places, closed } = apply({ [ID]: { status: "closed" }, [OTHER]: { status: "hidden" } });
  expect(places).toEqual([]);
  expect(closed.map(({ id }) => id)).toEqual([ID]);
  const again = apply({ [ID]: { status: "open" } }, {}, { places: [], closed: [make(ID)] });
  expect(again.places).toHaveLength(1);
  expect(again.closed).toEqual([]);
});

test("a place added by hand shows only in its own list", () => {
  const changes = { "add-0123456789ab": { type: "restaurants", country: "jp", set: { name: "New Ramen", area: "Tokyo", certified: "yes" } } };
  const added = apply(changes).places[2];
  expect(added).toMatchObject({ name: "New Ramen", area: "Tokyo", type: "restaurants", country: "jp" });
  expect(added.facts.certified).toBe("yes");
  expect(added.foods.map(({ key }) => key)).toContain("ramen");
  expect(applyUpdates({ places: [], closed: [] }, { changes, confirmed: {} }, "mosques", "jp").places).toEqual([]);
});

test("says how recently the details were checked", () => {
  const say = (place, confirmed = {}, changes = {}) => describeChecked(updatePlace(place, { changes, confirmed })).text;
  expect(say(make(ID))).toBe("On our list since March 2024. Nobody has confirmed it here yet.");
  expect(say(make(ID), { [ID]: "2027-01-03" })).toBe("A visitor said this was right on 3 January 2027.");
  expect(say(make(ID), { [ID]: "2027-01-03" }, { [ID]: { checkedOn: "2027-02-01" } })).toBe("Last checked by us on 1 February 2027.");
  expect(say(make(ID), { [ID]: "2027-03-03" }, { [ID]: { checkedOn: "2027-02-01" } })).toMatch(/visitor/);
  expect(say({ ...make(ID), id: "osm-n1" })).toMatch(/OpenStreetMap/);
});
