import { toPlace } from "./readPlace";
import { describeSearch, suggestChanges } from "./suggestions";

const make = (id, name, prefecture, halalCertification) =>
  toPlace({ _id: id, name, prefecture, halalCertification, location: prefecture }, "restaurants", "jp");
const places = [
  make("1", "Ramen One", "Osaka", "Yes"),
  make("2", "Ramen Two", "Osaka", "Yes"),
  make("3", "Ramen Three", "Nara", "No"),
  make("4", "Curry", "Nara", "Yes"),
];

test("offers the changes that would find something", () => {
  const search = { query: "ramen", area: "Nara", filters: ["certified"] };
  const labels = suggestChanges(places, search).map(({ label }) => label);
  expect(labels[0]).toBe("2 in Osaka");
  expect(labels).toHaveLength(3);
  expect(labels[2]).toBe("1 without “ramen”");
});

test("says what was searched for", () => {
  expect(describeSearch({ query: "ramen", area: "Nara", filters: [] }, "restaurants")).toBe(
    "No restaurants for “ramen” in Nara"
  );
});
