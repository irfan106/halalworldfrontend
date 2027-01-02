import { t } from "./i18n";

// Hours are stored as seven lists, Sunday first, of [open, close] minutes.
// A close time after 1440 means the place shuts after midnight.
const DAY = 1440;
export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const TIME_ZONES = { jp: "Asia/Tokyo", sk: "Asia/Seoul" };
const CANADA_ZONES = [
  [/British Columbia|^BC$/i, "America/Vancouver"],
  [/Alberta|^AB$/i, "America/Edmonton"],
  [/Saskatchewan|^SK$/i, "America/Regina"],
  [/Manitoba|^MB$/i, "America/Winnipeg"],
  [/Nova Scotia|New Brunswick|Prince Edward|^(NS|NB|PE)$/i, "America/Halifax"],
  [/Newfoundland|^NL$/i, "America/St_Johns"],
];

export const timeZoneOf = ({ country, area = "" }) =>
  TIME_ZONES[country] || (CANADA_ZONES.find(([pattern]) => pattern.test(area)) || [])[1] || "America/Toronto";

export const localClock = (timeZone, now = new Date()) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "long",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map(({ type, value }) => [type, value])
  );
  return { day: DAY_NAMES.indexOf(parts.weekday), minutes: Number(parts.hour) * 60 + Number(parts.minute) };
};

export const formatMinutes = (minutes) => {
  const time = minutes % DAY;
  return `${String(Math.floor(time / 60)).padStart(2, "0")}:${String(time % 60).padStart(2, "0")}`;
};

export const isOpenAt = (hours, day, minutes) =>
  hours[day].some(([open, close]) => minutes >= open && minutes < close) ||
  hours[(day + 6) % 7].some(([, close]) => close > DAY && minutes < close - DAY);

export const describeOpening = (place, now = new Date()) => {
  if (!place.hours) return null;
  const { day, minutes } = localClock(timeZoneOf(place), now);
  const today = place.hours[day];
  const current =
    today.find(([open, close]) => minutes >= open && minutes < close) ||
    place.hours[(day + 6) % 7]
      .map(([open, close]) => [open - DAY, close - DAY])
      .find(([, close]) => minutes < close);
  if (current) {
    const allDay = current[1] - current[0] >= DAY;
    return { open: true, text: allDay ? t("Open 24 hours") : t("Open until {time}", { time: formatMinutes(current[1]) }) };
  }
  const later = today.find(([open]) => open > minutes);
  return { open: false, text: later ? t("Closed, opens {time}", { time: formatMinutes(later[0]) }) : t("Closed now") };
};

export const describeDay = (ranges) =>
  ranges.length === 0
    ? t("Closed")
    : ranges
        .map(([open, close]) =>
          close - open >= DAY ? t("24 hours") : t("{open} to {close}", { open: formatMinutes(open), close: formatMinutes(close) })
        )
        .join(", ");
