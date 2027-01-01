import { closestCity, joinKinds, mapPath, middleOf, readPoint, sortByDistance, writePoint } from "./nearby";
import { filterPlaces } from "./places";

const openDays = Array(7).fill([[600, 1200]]);
const place = (id, lat, lng, more) => ({ id, name: id, country: "jp", area: "Tokyo", coords: { lat, lng }, facts: {}, ...more });
const from = { lat: 35.68, lng: 139.76 };

test("reads a point only when it is on the map", () => {
  expect(readPoint("35.68,139.767")).toEqual({ lat: 35.68, lng: 139.767 });
  expect(readPoint(writePoint({ lat: 43.6532, lng: -79.3832 }))).toEqual({ lat: 43.653, lng: -79.383 });
  ["", null, "95,10", "35.6", "a,b", "35,139,1"].forEach((text) => expect(readPoint(text)).toBeNull());
});

test("sorts every kind of place together by distance", () => {
  const items = joinKinds({
    restaurants: [place("far", 35.8, 139.76), place("near", 35.681, 139.76), place("unknown", 0, 0, { coords: null })],
    mosques: [place("mosque", 35.7, 139.76)],
    shops: [{ id: "shop", name: "shop", country: "jp", lat: 35.69, lng: 139.76 }],
  });
  expect(sortByDistance(items, from).map(({ item }) => item.id)).toEqual(["near", "shop", "mosque", "far"]);
});

test("open now leaves out closed and unknown restaurants, but not mosques", () => {
  const items = joinKinds({
    restaurants: [place("open", 35.681, 139.76, { hours: openDays }), place("unknown", 35.681, 139.76)],
    mosques: [place("mosque", 35.7, 139.76)],
  });
  const at = (time) => sortByDistance(items, from, { openNow: true }, new Date(time)).map(({ item }) => item.id);
  // 12:00 and 03:00 in Tokyo.
  expect(at("2027-01-01T03:00:00Z")).toEqual(["open", "mosque"]);
  expect(at("2026-12-31T18:00:00Z")).toEqual(["mosque"]);
});

test("the restaurant list can show only what is open", () => {
  const list = [place("open", 0, 0, { type: "restaurants", hours: openDays }), place("unknown", 0, 0, { type: "restaurants" })];
  const noon = new Date("2027-01-01T03:00:00Z");
  expect(filterPlaces(list, { openNow: true }, noon).map(({ id }) => id)).toEqual(["open"]);
});

test("picks the country and the middle of a list", () => {
  expect(closestCity({ lat: 37.5, lng: 127 }).id).toBe("seoul");
  const list = [place("a", 35.1, 139), place("b", 35.2, 139), place("c", 35.15, 139), place("lost", 43, 141)];
  expect(middleOf(list).lat).toBeCloseTo(35.2);
  expect(middleOf([{ coords: null }])).toBeNull();
  expect(mapPath("restaurants", "sk", [])).toBe("/near?show=restaurants&city=seoul");
  expect(mapPath("shops", "cand", [{ lat: 43.65, lng: -79.38 }], true)).toBe("/near?show=shops&at=43.650%2C-79.380&open=now");
});
