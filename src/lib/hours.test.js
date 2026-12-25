import { describeDay, describeOpening, isOpenAt, localClock, timeZoneOf } from "./hours";

// Lunch and dinner every day, and Saturday (6) dinner runs to 02:00.
const day = [[660, 900], [1020, 1320]];
const hours = [[], day, day, day, day, day, [[1020, 1560]]];
const tokyo = { country: "jp", hours };
// Tokyo is nine hours ahead of UTC.
const at = (text) => describeOpening(tokyo, new Date(text));

test("says when a place closes or next opens", () => {
  expect(at("2026-12-25T03:00Z")).toEqual({ open: true, text: "Open until 15:00" });
  expect(at("2026-12-25T06:30Z")).toEqual({ open: false, text: "Closed, opens 17:00" });
  expect(at("2026-12-25T14:00Z")).toEqual({ open: false, text: "Closed now" });
});

test("handles closing times after midnight", () => {
  // Sunday 01:00 in Tokyo still counts as Saturday night.
  expect(at("2026-12-26T16:00Z")).toEqual({ open: true, text: "Open until 02:00" });
  expect(at("2026-12-26T17:00Z")).toEqual({ open: false, text: "Closed now" });
  expect(isOpenAt(hours, 0, 60)).toBe(true);
});

test("a place without hours makes no claim", () => {
  expect(describeOpening({ country: "jp" })).toBeNull();
});

test("uses the clock where the place is", () => {
  expect(timeZoneOf({ country: "cand", area: "British Columbia" })).toBe("America/Vancouver");
  expect(timeZoneOf({ country: "cand", area: "Ontario" })).toBe("America/Toronto");
  expect(localClock("Asia/Seoul", new Date("2026-12-25T15:30Z"))).toEqual({ day: 6, minutes: 30 });
});

test("writes out a day", () => {
  expect(describeDay([])).toBe("Closed");
  expect(describeDay([[0, 1440]])).toBe("24 hours");
  expect(describeDay(day)).toBe("11:00 to 15:00, 17:00 to 22:00");
});
