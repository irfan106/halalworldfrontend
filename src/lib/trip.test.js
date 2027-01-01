import { CITIES } from "../data/cities";
import { GUIDES } from "../data/guides";
import { findRoute, stopCoords, stopNames } from "../data/routes";
import { describeDistance, distanceKm, nearest } from "./geo";
import { isMosque } from "./places";
import { addDays, dateAt, formatTime, hijriParts, prayerTimes, ramadanDates } from "./prayer";

test("finds the stops between two cities in both directions", () => {
  const route = findRoute("jp", "Tokyo", "Kyoto");
  expect(route).toEqual(["Tokyo", "Shin-Yokohama", "Odawara", "Shizuoka", "Hamamatsu", "Nagoya", "Kyoto"]);
  expect(findRoute("jp", "Kyoto", "Tokyo")).toEqual([...route].reverse());
});

test("changes line where two meet, and admits when nothing connects", () => {
  expect(findRoute("sk", "Seoul", "Jeonju")).toEqual(["Seoul", "Suwon", "Cheonan-Asan", "Osong", "Jeonju"]);
  expect(findRoute("cand", "Toronto", "Calgary")).toEqual([]);
  expect(findRoute("jp", "Tokyo", "Atlantis")).toEqual([]);
});

test("every stop is on a line and has a sensible position", () => {
  ["jp", "sk", "cand"].forEach((country) =>
    stopNames(country).forEach((name) => {
      const others = stopNames(country).filter((other) => other !== name);
      expect(others.some((other) => findRoute(country, name, other).length > 0)).toBe(true);
      const { lat, lng } = stopCoords(country, name);
      expect(lat).toBeGreaterThan(30);
      expect(Math.abs(lng)).toBeGreaterThan(65);
    })
  );
});

test("guide sights are in their own city", () => {
  GUIDES.forEach(({ id, sights }) => {
    const city = CITIES.find((item) => item.id === id);
    expect(sights).toHaveLength(3);
    // Jeju is an island, and its best known sight is on the far side of it.
    const furthest = id === "jeju" ? 45 : 15;
    sights.forEach(({ coords }) => expect(distanceKm(city.coords, coords)).toBeLessThan(furthest));
  });
});

test("distances read as walking time when close", () => {
  expect(describeDistance(0.4)).toBe("About 7 min walk");
  expect(describeDistance(4)).toBe("About 4.0 km");
  expect(describeDistance(0.4, true)).toBe("Within about 1 km");
});

test("nearest ignores places without a position", () => {
  const from = { lat: 35, lng: 135 };
  const places = [
    { id: "far", coords: { lat: 35.05, lng: 135 } },
    { id: "unknown" },
    { id: "near", coords: { lat: 35.01, lng: 135 } },
    { id: "too far", coords: { lat: 36, lng: 135 } },
  ];
  expect(nearest(places, from).map(({ place }) => place.id)).toEqual(["near", "far"]);
});

test("finds the next Ramadan, and the current one while it lasts", () => {
  const next = ramadanDates(new Date(2026, 11, 25, 12));
  expect(next.year).toBe(1448);
  expect(hijriParts(next.days[0])).toEqual({ day: 1, month: 9, year: 1448 });
  expect(next.days[0].getFullYear()).toBe(2027);
  expect([29, 30]).toContain(next.days.length);
  expect(ramadanDates(next.days[10]).days[0].getTime()).toBe(next.days[0].getTime());
});

test("prayer times are in order and in the city's own time", () => {
  const tokyo = CITIES.find(({ id }) => id === "tokyo");
  const date = dateAt("Asia/Tokyo", 0, new Date("2027-02-10T00:00Z"));
  const times = prayerTimes(tokyo.coords, date, "MuslimWorldLeague");
  expect(times.fajr < times.dhuhr && times.dhuhr < times.asr && times.asr < times.maghrib).toBe(true);
  // Sunset in Tokyo on 10 February is about 17:15.
  expect(formatTime(times.maghrib, "Asia/Tokyo")).toMatch(/^17:1\d$/);
});

test("tells mosques from prayer rooms in shops and hotels", () => {
  const name = (value) => isMosque({ type: "mosques", name: value });
  expect(["Tokyo Camii", "Masjid Assalam", "Musholla Al-Noor", "Kobe Mosque"].map(name)).toEqual([true, true, true, true]);
  expect(["Lotte World Mall", "Narita International Airport"].map(name)).toEqual([false, false]);
});

test("the day after the last day of Ramadan is the first of Shawwal", () => {
  const { days } = ramadanDates(new Date(2026, 11, 26, 12));
  const { day, month } = hijriParts(addDays(days[days.length - 1], 1));
  expect([day, month]).toEqual([1, 10]);
});
