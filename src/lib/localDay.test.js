import { CITIES } from "../data/cities";
import { describeWait, localDay } from "./localDay";

const tokyo = CITIES.find(({ id }) => id === "tokyo");
const toronto = CITIES.find(({ id }) => id === "toronto");
// Times in Tokyo, which is nine hours ahead of UTC all year.
const inTokyo = (time) => new Date(`2026-12-26T${time}:00+09:00`);

test("the sky follows the local time in the city", () => {
  const phaseAt = (time) => localDay(tokyo, inTokyo(time)).phase;
  expect(["02:00", "06:00", "12:00", "16:20", "22:00"].map(phaseAt)).toEqual([
    "night", "dawn", "day", "sunset", "night",
  ]);
});

test("one moment has a different time and sky in each city", () => {
  const now = inTokyo("12:00");
  expect(localDay(tokyo, now)).toMatchObject({ clock: "12:00", phase: "day" });
  expect(localDay(toronto, now)).toMatchObject({ clock: "22:00", phase: "night" });
});

test("finds the next prayer, also after Isha and after midnight", () => {
  expect(localDay(tokyo, inTokyo("12:00")).next).toMatchObject({ name: "Asr" });
  const evening = localDay(tokyo, inTokyo("23:00"));
  expect(evening.next).toMatchObject({ name: "Fajr", isTomorrow: true });
  expect(evening.next.minutes).toBeGreaterThan(5 * 60);
  expect(evening.next.minutes).toBeLessThan(8 * 60);
  const early = localDay(tokyo, inTokyo("02:00"));
  expect(early.next.name).toBe("Fajr");
  expect(early.next.isTomorrow).toBeUndefined();
});

test("the sun and moon move steadily across the sky", () => {
  const at = (time) => localDay(tokyo, inTokyo(time));
  expect(at("11:40").progress).toBeCloseTo(0.5, 1);
  expect(at("23:40").progress).toBeCloseTo(0.5, 1);
  expect(at("01:00").progress).toBeGreaterThan(at("23:40").progress);
  expect(at("01:00").isDark).toBe(true);
});

test("describes a wait in hours and minutes", () => {
  expect([5, 60, 177].map(describeWait)).toEqual(["5 min", "1 h", "2 h 57 min"]);
});
