import { filterPlaces, shortAddress } from "./places";
import { toPlace } from "./readPlace";
import { countPrayerKinds, prayerKind } from "./prayerPlaces";

const make = (name, location = "") => toPlace({ _id: name, name, location, prefecture: "Tokyo" }, "mosques", "jp");

test("reads the kind of place from its name", () => {
  const kind = (name) => prayerKind({ name }).key;
  expect(["Al-Hidaya Gimhae Andong Center", "Association Musulmane de Lachine"].map(kind)).toEqual(["mosque", "mosque"]);
  expect(kind("Seoul National University Hospital")).toBe("hospital");
  expect(kind("Seoul National University")).toBe("university");
  expect(kind("Gwangju Institute of Science and Technology")).toBe("university");
  expect(kind("Bestwestern Harbor Park Hotel")).toBe("hotel");
  expect(kind("Mitsui Outlet Park Kisarazu")).toBe("shop");
  expect(kind("Narita International Airport")).toBe("airport");
  expect(kind("Republic of Tamna")).toBe("sight");
  expect(kind("Prayer room")).toBe("other");
});

test("counts kinds with mosques first and filters on them", () => {
  const places = ["Prayer room", "Hotel A", "Hotel B", "Airport", "Kobe Mosque"].map((name) => make(name));
  expect(countPrayerKinds(places).map(({ key, count }) => [key, count])).toEqual([
    ["mosque", 1],
    ["hotel", 2],
    ["airport", 1],
    ["other", 1],
  ]);
  expect(filterPlaces(places, { kind: "hotel" })).toHaveLength(2);
  expect(filterPlaces(places, { sort: "mosque" })[0].name).toBe("Kobe Mosque");
});

test("tidies names and addresses", () => {
  const name = (value) => make(value).name;
  expect(["KIRYU MASJID", "MAsjid Kandatsu", "Bilal - Centre ????", "prayer room", "LAOX Main Shop"].map(name)).toEqual([
    "Kiryu Masjid",
    "Masjid Kandatsu",
    "Bilal - Centre",
    "Prayer room",
    "LAOX Main Shop",
  ]);
  expect(make("New Saladin(Sungseo) (뉴살라딘(성서점))")).toMatchObject({ name: "New Saladin(Sungseo)", localName: "뉴살라딘(성서점)" });
  expect(make("Hisbiscus ((주)파티나라)")).toMatchObject({ name: "Hisbiscus", localName: "(주)파티나라" });
  const short = (location) => shortAddress(make("A", location));
  expect(short("Japan, 〒261-8535 Chiba, Mihama Ward, Toyosuna, １−５")).toBe("Chiba, Mihama Ward, Toyosuna, 1-5");
  expect(short("3F, 2 Chome-16-11 Akabaneminami, Kita-ku, Tokyo 115-0044, Japan")).toBe("3F, 2 Chome-16-11 Akabaneminami, Kita-ku, Tokyo");
  expect(short("3-2-18 Hakozaki, Fukuoka-shi, Postal Code : 812-0053")).toBe("3-2-18 Hakozaki, Fukuoka-shi");
  expect(short("190 Milvan Dr Unit 7, North York, ON M9L 1Z9, Canada")).toBe("190 Milvan Dr Unit 7, North York, ON");
  expect(short("")).toBe("Tokyo");
});
