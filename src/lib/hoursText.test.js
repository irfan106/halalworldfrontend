import { readDay, writeDay } from "./hoursText";

test("reads what someone would type", () => {
  expect(readDay("11:00-14:30, 17:00 to 22:00")).toEqual([[660, 870], [1020, 1320]]);
  expect(readDay("18:00-02:00")).toEqual([[1080, 1560]]);
  expect(readDay("Closed")).toEqual([]);
  expect(readDay("24 hours")).toEqual([[0, 1440]]);
});

test("says when it can't read it", () => {
  ["lunch", "11-14", "11:00-", "25:00-26:00", "11:70-12:00", "11:00-11:00"].forEach((text) => expect(readDay(text)).toBeNull());
});

test("writes the same hours back", () => {
  [[], [[0, 1440]], [[660, 870], [1020, 1320]], [[1080, 1560]], [[600, 1440]]].forEach((spans) =>
    expect(readDay(writeDay(spans))).toEqual(spans)
  );
});
