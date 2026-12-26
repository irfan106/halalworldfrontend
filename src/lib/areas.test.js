import { findArea, listPath } from "./areas";
import { describeList, listTitle, placeTitle } from "./pageMeta";
import { toPlace } from "./places";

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

test("only a certified restaurant is called halal certified", () => {
  const place = (halalCertification) =>
    toPlace({ _id: "1", name: "Ali", prefecture: "Tokyo", halalCertification, pork: "No" }, "restaurants", "jp");
  expect(placeTitle(place("Yes"))).toBe("Ali, halal certified restaurant in Tokyo");
  expect(placeTitle(place(""))).toBe("Ali, restaurant in Tokyo");
  expect(describeList("restaurants", "jp", "Tokyo", [place("Yes"), place("")])).toMatch(
    /^2 restaurants in Tokyo, Japan\. 1 is halal certified and 2 serve no pork\./
  );
});
