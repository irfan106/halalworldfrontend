import { CITIES } from "../data/cities";
import { RULE_TITLES, SCHOOLS, UNITS } from "../data/travelPrayers";
import { daysFrom, listEvents, toCalendar } from "./calendar";
import { loadDeclination, readHeading, toCircle, turnTo } from "./compass";
import { clockHour, describeBearing, describeTurn, qiblaBearing } from "./qibla";

const city = (id) => CITIES.find((item) => item.id === id);

test("points to Makkah from each country", () => {
  const bearing = (id) => Math.round(qiblaBearing(city(id).coords));
  expect(bearing("tokyo")).toBe(293);
  expect(bearing("seoul")).toBe(286);
  expect(bearing("toronto")).toBe(55);
  expect(bearing("vancouver")).toBe(17);
});

test("says the direction in plain words", () => {
  expect([0, 45, 293, 350, 11].map(describeBearing)).toEqual([
    "North",
    "North-east",
    "Between west and north-west",
    "North",
    "North",
  ]);
  expect(describeBearing(335)).toBe("Between north-west and north");
  expect([293, 55, 3, 359].map(clockHour)).toEqual([10, 2, 12, 12]);
  expect(describeTurn(293)).toBe("turn 67° to your left");
  expect(describeTurn(55)).toBe("turn 55° to your right");
});

test("reads a phone's compass", () => {
  expect(readHeading({ webkitCompassHeading: 90 })).toBe(90);
  // On other phones the angle runs the other way.
  expect(readHeading({ absolute: true, alpha: 270 })).toBe(90);
  expect(readHeading({ absolute: true, alpha: 270 }, 90)).toBe(180);
  expect(readHeading({ absolute: false, alpha: 270 })).toBeNull();
  expect(readHeading({ absolute: true, alpha: null })).toBeNull();
  expect(turnTo(350, 10)).toBe(20);
  expect(turnTo(10, 350)).toBe(-20);
  expect(toCircle(-5)).toBe(355);
});

test("corrects for magnetic north", async () => {
  const at = (id) => loadDeclination(city(id).coords, new Date("2027-01-01"));
  const [tokyo, toronto, vancouver] = await Promise.all(["tokyo", "toronto", "vancouver"].map(at));
  expect(tokyo).toBeGreaterThan(-9);
  expect(tokyo).toBeLessThan(-7);
  expect(toronto).toBeGreaterThan(-12);
  expect(toronto).toBeLessThan(-9);
  expect(vancouver).toBeGreaterThan(14);
  expect(vancouver).toBeLessThan(17);
});

test("makes a calendar file that follows the standard", () => {
  const options = { city: city("tokyo"), kind: "prayers", method: "MuslimWorldLeague" };
  const events = listEvents({ ...options, days: daysFrom(new Date(2027, 1, 10, 12), 7) });
  expect(events).toHaveLength(35);
  const text = toCalendar({ ...options, events, reminder: 10 });
  const lines = text.split("\r\n");
  expect(lines[0]).toBe("BEGIN:VCALENDAR");
  expect(lines.every((line) => Buffer.byteLength(line) <= 75)).toBe(true);
  expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(35);
  expect(text.match(/TRIGGER:-PT10M/g)).toHaveLength(35);
  expect(new Set(text.match(/UID:.*/g)).size).toBe(35);
  // Sunset in Tokyo on 10 February is about 17:15, which is 08:15 in UTC.
  expect(text).toMatch(/UID:20270210-prayers-maghrib-tokyo@halal-world\.co\.in\r\n.*\r\nDTSTART:20270210T081\d\d\dZ/);
  expect(toCalendar({ ...options, events })).not.toContain("VALARM");
});

test("Ramadan has the end of suhoor and iftar, and Hanafi Asr is later", () => {
  const options = { city: city("toronto"), method: "NorthAmerica", days: [new Date(2027, 1, 10, 12)] };
  expect(listEvents({ ...options, kind: "ramadan" }).map(({ title }) => title)).toEqual(["Suhoor ends", "Iftar"]);
  const asr = (school) => listEvents({ ...options, kind: "prayers", asr: school }).find(({ key }) => key === "asr").start;
  expect(asr("hanafi") - asr("standard")).toBeGreaterThan(30 * 60 * 1000);
});

test("every travel prayer rule has an answer and a source", () => {
  SCHOOLS.forEach((school) =>
    RULE_TITLES.forEach(([key]) => {
      expect(school[key].answer).toBeTruthy();
      expect(school[key].sources.length).toBeGreaterThan(0);
      school[key].sources.forEach(([name, href]) => {
        expect(name).toBeTruthy();
        expect(href).toMatch(/^https:\/\//);
      });
    })
  );
  // Only the prayers of four units are shortened.
  UNITS.forEach(([, home, away]) => expect(away).toBe(home === 4 ? 2 : home));
});
