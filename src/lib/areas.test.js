import prefectures from "../data/prefectures.json";
import { TOWNS } from "../data/towns";
import { findArea, findTowns, isInArea, listPath } from "./areas";
import { describeList, fullTitle, listPageTitle, listTitle, placeTitle } from "./pageMeta";
import { countTowns, filterPlaces } from "./places";
import { toPlace } from "./readPlace";

test("areas have their own address, and it leads back to the area", () => {
  expect(listPath("restaurants", "jp", "Kyoto")).toBe("/restaurants/jp/kyoto");
  expect(listPath("mosques", "cand", "British Columbia", "kind=mosque")).toBe("/mosques/cand/british-columbia?kind=mosque");
  expect(findArea("cand", "british-columbia")).toBe("British Columbia");
  expect(findArea("sk", "jeju-do")).toBe("Jeju-do");
});

test("place ids and unknown areas aren't mistaken for an area", () => {
  expect(findArea("jp", "66093f53f0ba9b88a9b6921e")).toBe("");
  expect(findArea("xx", "kyoto")).toBe("");
  expect(listPath("restaurants", "jp", "Atlantis")).toBe("/restaurants/jp?area=Atlantis");
  expect(listPath("restaurants", "jp")).toBe("/restaurants/jp");
});

test("titles name the place people search for", () => {
  expect(listTitle("restaurants", "jp", "Kyoto")).toBe("Halal restaurants in Kyoto, Japan");
  expect(listTitle("mosques", "sk", "Jeju-do")).toBe("Mosques and prayer rooms in Jeju, South Korea");
  expect(listTitle("mosques", "cand")).toBe("Mosques in Canada");
});

test("search results get the words people use, and no title cut short by our name", () => {
  expect(listPageTitle("restaurants", "jp", "Nagano")).toBe("Halal food and restaurants in Nagano, Japan");
  expect(listPageTitle("mosques", "jp", "Nagano")).toBe("Mosques and prayer rooms in Nagano, Japan");
  expect(fullTitle("Short")).toBe("Short | Halal World");
  const long = "Masjid Al Abedeen, Islamic Research Center of Canada, mosque in Scarborough";
  expect(fullTitle(long)).toBe(long);
});

test("only a certified restaurant is called halal certified", () => {
  const place = (halalCertification) =>
    toPlace({ _id: "1", name: "Ali", prefecture: "Tokyo", halalCertification, pork: "No" }, "restaurants", "jp");
  expect(placeTitle(place("Yes"))).toBe("Ali, halal certified restaurant in Tokyo");
  expect(placeTitle(place(""))).toBe("Ali, restaurant in Tokyo");
  expect(describeList("restaurants", "jp", "Tokyo", [place("Yes"), place("")])).toMatch(
    /^2 restaurants in Tokyo, Japan\. 1 is halal certified and 2 serve no pork\./
  );
});

test("towns have their own page, named the way people search", () => {
  expect(listPath("restaurants", "jp", "Nagoya")).toBe("/restaurants/jp/nagoya");
  expect(findArea("jp", "shin-okubo")).toBe("Shin-Okubo");
  expect(listTitle("restaurants", "jp", "Nagoya")).toBe("Halal restaurants in Nagoya, Japan");
  expect(listTitle("restaurants", "jp", "Asakusa")).toBe("Halal restaurants in Asakusa, Tokyo");
});

test("a town never has the name of an area, or of another town", () => {
  Object.entries(TOWNS).forEach(([country, towns]) => {
    const names = towns.map(({ name }) => name);
    expect(new Set(names).size).toBe(names.length);
    expect(names.filter((name) => prefectures.includes(name))).toEqual([]);
    towns.forEach(({ name, area }) => expect(findArea(country, listPath("mosques", country, area).split("/")[3])).toBe(area));
  });
});

test("the town is read from the address", () => {
  const towns = (country, area, address) => findTowns({ country, area, address });
  expect(towns("jp", "Tokyo", "1-2-3 Hyakunincho, Shinjuku-ku, Tokyo")).toEqual(["Shin-Okubo", "Shinjuku"]);
  expect(towns("jp", "Aichi", "4-5 Sakae, Naka Ward, Nagoya, Aichi")).toEqual(["Nagoya"]);
  // Nago is in Okinawa, and isn't the start of Nagoya.
  expect(towns("jp", "Okinawa", "1 Nagoya, Okinawa")).toEqual([]);
  expect(towns("cand", "Ontario", "12 London Road, Sarnia, ON")).toEqual([]);
  expect(towns("cand", "Ontario", "12 King Street, London, ON N6A 1A1")).toEqual(["London"]);
});

test("a town's list holds its own places, and small towns get no page", () => {
  const places = ["Nagoya", "Nagoya", "Nagoya", "Toyota"].map((town, index) =>
    toPlace({ _id: String(index), name: `Place ${index}`, prefecture: "Aichi", location: `1 Main St, ${town}, Aichi` }, "restaurants", "jp")
  );
  expect(filterPlaces(places, { area: "Nagoya" })).toHaveLength(3);
  expect(filterPlaces(places, { area: "Aichi" })).toHaveLength(4);
  expect(isInArea(places[3], "Nagoya")).toBe(false);
  expect(countTowns(places)).toEqual([["Nagoya", 3]]);
  expect(countTowns(places.slice(1))).toEqual([]);
  expect(placeTitle(places[0])).toBe("Place 0, restaurant in Nagoya");
});
