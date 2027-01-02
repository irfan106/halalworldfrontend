import { checkQuery, filterPlaces } from "./places";
import { toPlace } from "./readPlace";
import { fromIndexRow, toIndexRow } from "./placeIndex";
import { countTypos, normalize, toWords } from "./search";
import { buildCorpus, searchAll } from "./searchAll";

const make = (id, type, name, country, prefecture, location, more = {}) =>
  toPlace({ _id: id, name, prefecture, location, ...more }, type, country);

const places = [
  make("1", "restaurants", "Ayam-Ya", "jp", "Tokyo", "Nishi-Shinjuku, Shinjuku, Tokyo", { description: "Halal ramen", halalCertification: "Yes" }),
  make("2", "restaurants", "Kebab Box", "jp", "Osaka", "Namba, Osaka", { pork: "Yes" }),
  make("3", "restaurants", "Café Montréal", "cand", "Quebec", "Montréal, Quebec"),
  make("4", "mosques", "Tokyo Camii", "jp", "Tokyo", "Shibuya, Tokyo"),
  make("5", "mosques", "Seoul Central Masjid", "sk", "Seoul", "Yongsan-gu, Seoul"),
];
const shops = [{ id: "s1", name: "Noor Halal Meat", kind: "Butcher", area: "Toronto, Ontario", country: "cand", lat: 43, lng: -79 }];
const additives = [{ code: "E471", number: "471", name: "Mono- and Diglycerides of Fatty Acids", type: "", job: "Emulsifier" }];
const corpus = buildCorpus({ places, shops, additives });
const found = (query, options) =>
  Object.fromEntries(searchAll(corpus, query, options).groups.map(({ key, items }) => [key, items.map(({ name, code, title }) => name || code || title)]));

test("counts the letters that differ", () => {
  expect(countTypos("shinjoku", "shinjuku", 2)).toBe(1);
  expect(countTypos("koyto", "kyoto", 2)).toBe(1);
  expect(countTypos("osaka", "nagoya", 2)).toBe(3);
});

test("ignores accents and little words, but not Japanese marks", () => {
  expect(normalize("Ōsaka Montréal")).toBe("osaka montreal");
  expect(normalize("ガスト")).toBe("ガスト");
  expect(toWords("Ramen in Tokyo")).toEqual(["ramen", "tokyo"]);
  expect(toWords("the")).toEqual(["the"]);
});

test("only changes words that are found nowhere", () => {
  const corrected = (query, list = places) => checkQuery(list, query).corrected;
  expect(corrected("ramen Shinjoku")).toBe("ramen shinjuku");
  expect(corrected("ramen shinj")).toBe("");
  expect(corrected("Tokyo")).toBe("");
  expect(corrected("xyzzy")).toBe("");
  expect(corrected("shinjoku", [])).toBe("");
});

test("offers the common spelling when a listing has the same mistake", () => {
  const named = (name, index) => make(`h${index}`, "restaurants", name, "jp", "Hiroshima", "Japan");
  const list = [named("Hirosima Grill", 0), ...Array.from({ length: 12 }, (_, index) => named(`Hiroshima Halal ${index}`, index + 1))];
  const typo = make("t", "restaurants", "Hirosima", "jp", "Nara", "Nara");
  expect(checkQuery([typo, ...list.slice(1)], "hirosima")).toMatchObject({ search: "hirosima", corrected: "", suggestion: "hiroshima" });
  // Together with another word it finds nothing, so the common one is used.
  expect(checkQuery([typo, ...list.slice(1)], "hirosima halal 5")).toMatchObject({ corrected: "hiroshima halal 5" });
});

test("knows other accepted spellings", () => {
  const list = [make("1", "restaurants", "Briyani House", "sk", "Busan", "Busan")];
  expect(filterPlaces(list, { query: "biriyani Pusan" })).toHaveLength(1);
});

test("finds accented names and places by what they are", () => {
  const names = (query) => filterPlaces(places, { query }).map(({ name }) => name);
  expect(names("montreal")).toEqual(["Café Montréal"]);
  expect(names("halal restaurant osaka")).toEqual(["Kebab Box"]);
  expect(names("masjid tokyo")).toEqual(["Tokyo Camii"]);
});

test("one search finds every kind of thing", () => {
  expect(found("tokyo")).toEqual({
    cities: ["Tokyo"],
    restaurants: ["Ayam-Ya"],
    mosques: ["Tokyo Camii"],
    airports: ["Tokyo Haneda", "Tokyo Narita"],
  });
  expect(found("E471")).toEqual({ additives: ["Mono- and Diglycerides of Fatty Acids"] });
  expect(found("halal meat toronto").shops).toEqual(["Noor Halal Meat"]);
  expect(found("sehri").pages).toHaveLength(1);
  expect(Object.keys(found("mosque seoul"))[0]).toBe("mosques");
});

test("keeps to one country and to halal rules", () => {
  expect(found("seoul", { country: "jp" })).toEqual({});
  expect(found("osaka", { filters: ["certified"] }).restaurants).toBeUndefined();
});

test("corrects the spelling of anything on the site", () => {
  expect(searchAll(corpus, "Mosqe Tokio").corrected).toBe("mosque tokyo");
});

test("the short list keeps what search and the cards need", () => {
  places.forEach((place) => {
    const copy = fromIndexRow(JSON.parse(JSON.stringify(toIndexRow(place))));
    ["id", "type", "country", "name", "area", "address", "description", "facts", "foods", "towns"].forEach((key) =>
      expect(copy[key]).toEqual(place[key])
    );
  });
});
