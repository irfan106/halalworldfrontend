import { describeFact, FACTS, filterPlaces } from "./places";
import { toPlace } from "./readPlace";

const restaurant = (over) =>
  toPlace({ _id: "1", name: "Song Jung (송정)", prefecture: "Seoul", ...over }, "restaurants", "sk");

test("splits local names and cleans blanks", () => {
  const place = restaurant({ description: "N/A", totalSeats: "60 seats" });
  expect([place.name, place.localName]).toEqual(["Song Jung", "송정"]);
  expect(place.description).toBe("");
  expect(place.seats).toBe("60");
});

test("tells websites and phone numbers apart", () => {
  expect(restaurant({ officialPage: "+82-2-731-2503, 1899-4949" })).toMatchObject({ website: "", phone: "+82-2-731-2503" });
  expect(restaurant({ officialPage: "www.al-flah.com" })).toMatchObject({ website: "https://www.al-flah.com", phone: "" });
  // eslint-disable-next-line no-script-url
  expect(restaurant({ officialPage: "javascript:alert(1)" })).toMatchObject({ website: "", phone: "" });
});

test("drops links to websites that were taken over", () => {
  expect(restaurant({ officialPage: "http://wasou.co/" }).website).toBe("");
  expect(restaurant({ officialPage: "https://www.crustysmtl.ca/menu?a=1" }).website).toBe("");
  expect(restaurant({ officialPage: "http://notwasou.co/" }).website).toBe("http://notwasou.co/");
});

test("reads the first complete phone number", () => {
  const phone = (contact) => toPlace({ _id: "1", name: "A", contact }, "mosques", "jp").phone;
  expect(phone(",+81-3-3971-5631")).toBe("+81-3-3971-5631");
  expect(phone("080-3159-0152/080-4437-2526")).toBe("080-3159-0152");
  expect(phone("(+81) 70-4395-7417/08054751932(Imam)")).toBe("(+81) 70-4395-7417");
});

test("fixes areas and skips the dead photo host", () => {
  const place = restaurant({ prefecture: "인천광역시 연수구", imgUrl: "https://static.halalfoodinjapan.com/a.jpg" });
  expect(place.area).toBe("Incheon");
  expect(place.image).toBe("");
});

test("missing facts are 'Not stated' and never pass a filter", () => {
  const unknown = restaurant({});
  const noPork = restaurant({ pork: "No" });
  const pork = FACTS.find((fact) => fact.key === "pork");
  expect(describeFact(unknown, pork)[0]).toBe("Not stated");
  expect(describeFact(noPork, pork)).toEqual(["No pork", "good"]);
  expect(filterPlaces([unknown, noPork], { filters: ["pork"] })).toEqual([noPork]);
});

test("search ranks name matches first", () => {
  const byAddress = restaurant({ name: "Aa Grill", location: "Kebab street" });
  const byName = restaurant({ name: "Zed Kebab" });
  expect(filterPlaces([byAddress, byName], { query: "kebab", sort: "name" })).toEqual([byName, byAddress]);
});

test("lists certified places first and pork-serving places last", () => {
  const pork = restaurant({ name: "A", halalCertification: "No", pork: "Yes", alcohol: "No", prayerRoom: "Yes", muslimMenu: "Yes" });
  const silent = restaurant({ name: "B" });
  const certified = restaurant({ name: "C", halalCertification: "Yes" });
  expect(filterPlaces([pork, silent, certified], {}).map((p) => p.name)).toEqual(["C", "B", "A"]);
});

test("trusts the address when the filed prefecture is wrong", () => {
  const area = (prefecture, location) => toPlace({ _id: "1", name: "Luna", prefecture, location }, "restaurants", "jp").area;
  expect(area("Fukushima", "Tsukiji 3-17-10 Chuo-ku, Tokyo, Japan 1040045")).toBe("Tokyo");
  expect(area("Osaka", "7-1 Fukushima, Fukushima-ku, Osaka")).toBe("Osaka");
  expect(area("Kyoto", "12 Sanjo-dori")).toBe("Kyoto");
});

test("a page that is gone links to the front page, or nowhere", () => {
  expect(restaurant({ officialPage: "https://www.siddique.co.jp/hanzomon/" }).website).toBe("https://www.siddique.co.jp/");
  expect(restaurant({ officialPage: "https://bengal-curry.business.site" }).website).toBe("");
});
