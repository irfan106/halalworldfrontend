import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from "adhan";

// Which method each country's community timetables most often follow. Local
// mosques can differ by a few minutes, and the page says so.
export const METHODS = {
  MuslimWorldLeague: "Muslim World League",
  NorthAmerica: "Islamic Society of North America",
  UmmAlQura: "Umm al-Qura, Makkah",
  Egyptian: "Egyptian General Authority",
  Karachi: "University of Islamic Sciences, Karachi",
};
export const defaultMethod = (country) => (country === "cand" ? "NorthAmerica" : "MuslimWorldLeague");

// adhan reads the day, month and year from a Date in the browser's own time
// zone, so build one that carries the calendar date at the place instead.
export const dateAt = (timeZone, offsetDays = 0, now = new Date()) => {
  const [year, month, day] = new Intl.DateTimeFormat("en-CA", { timeZone })
    .format(now)
    .split("-")
    .map(Number);
  return new Date(year, month - 1, day + offsetDays, 12);
};

// Asr starts later in the Hanafi school than in the others.
export const ASR_TIMES = { standard: "Earlier: Maliki, Shafi'i, Hanbali", hanafi: "Later: Hanafi" };

export const prayerTimes = (coords, date, method, asr = "standard") => {
  const settings = CalculationMethod[method]();
  if (asr === "hanafi") settings.madhab = Madhab.Hanafi;
  return new PrayerTimes(new Coordinates(coords.lat, coords.lng), date, settings);
};

export const formatTime = (date, timeZone) =>
  new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }).format(date);

export const formatDate = (date) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(date);

const hijri = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
});

export const hijriParts = (date) => {
  const parts = Object.fromEntries(hijri.formatToParts(date).map(({ type, value }) => [type, value]));
  return { day: parseInt(parts.day, 10), month: parseInt(parts.month, 10), year: parseInt(parts.year, 10) };
};

export const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);

// The current Ramadan, or the next one, as a list of dates.
export const ramadanDates = (today) => {
  let start = today;
  if (hijriParts(today).month === 9) {
    start = addDays(today, 1 - hijriParts(today).day);
  } else {
    while (hijriParts(start).month !== 9) start = addDays(start, 1);
  }
  const { year } = hijriParts(start);
  const days = [];
  for (let day = start; hijriParts(day).month === 9; day = addDays(day, 1)) days.push(day);
  return { year, days };
};

export const nextFriday = (today) => addDays(today, (5 - today.getDay() + 7) % 7);
