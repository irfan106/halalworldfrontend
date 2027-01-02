import { toPlace } from "./readPlace";
import { toBreadcrumbs, toOpeningHours, toStructuredData } from "./structuredData";

const read = (value) => JSON.parse(JSON.stringify(value));
const place = (over, type = "restaurants", country = "jp") => ({
  ...toPlace({ _id: "66093f53f0ba9b88a9b6921e", name: "Ali", prefecture: "Tokyo", ...over }, type, country),
  hours: over.hours || null,
});

test("splits the address into the parts Google asks for", () => {
  const { address } = read(toStructuredData(place({ location: "1-3-18, Kanda Jimbocho, Chiyoda-ku, Tokyo 101-0051" })));
  expect(address).toEqual({
    "@type": "PostalAddress",
    streetAddress: "1-3-18, Kanda Jimbocho, Chiyoda-ku, Tokyo",
    addressRegion: "Tokyo",
    postalCode: "101-0051",
    addressCountry: "JP",
  });
  const canada = place({ prefecture: "Ontario", location: "402 King St N, Waterloo, ON N2J 2Z3, Canada" }, "restaurants", "cand");
  expect(read(toStructuredData(canada)).address).toMatchObject({ postalCode: "N2J 2Z3", addressCountry: "CA" });
});

test("groups days, and writes closed, late and all-day hours Google's way", () => {
  const lunch = [660, 900];
  const late = [1080, 1620];
  expect(toOpeningHours([[], [lunch, late], [lunch, late], [[0, 1440]], [[1020, 1440]], [], []])).toEqual(
    [
      [["Sunday", "Friday", "Saturday"], "00:00", "00:00"],
      [["Monday", "Tuesday"], "11:00", "15:00"],
      [["Monday", "Tuesday"], "18:00", "03:00"],
      [["Wednesday"], "00:00", "23:59"],
      [["Thursday"], "17:00", "00:00"],
    ].map(([dayOfWeek, opens, closes]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek, opens, closes }))
  );
});

test("says nothing that isn't known", () => {
  const data = read(toStructuredData(place({ officialPage: "03-1234-5678" })));
  expect(Object.keys(data)).toEqual(["@context", "@type", "name", "url", "address"]);
  expect(data.address).not.toHaveProperty("streetAddress");
  expect(read(toStructuredData(place({ halalCertification: "Yes" }))).servesCuisine).toBe("Halal");
});

test("only a mosque is called a mosque", () => {
  expect(toStructuredData(place({ name: "Tokyo Camii" }, "mosques"))["@type"]).toBe("Mosque");
  expect(toStructuredData(place({ name: "Hilton Tokyo" }, "mosques"))).toMatchObject({
    "@type": "PlaceOfWorship",
    name: "Hilton Tokyo prayer room",
  });
});

test("the path to a page counts from one and uses full addresses", () => {
  const { itemListElement } = toBreadcrumbs([["Mosques in Canada", "/mosques/cand"], ["Ali", "/mosques/cand/1"]], "https://example.com");
  expect(itemListElement.map(({ position, item }) => [position, item])).toEqual([
    [1, "https://example.com/mosques/cand"],
    [2, "https://example.com/mosques/cand/1"],
  ]);
});
