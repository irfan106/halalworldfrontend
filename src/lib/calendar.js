// Prayer times as a calendar file (RFC 5545), made in the browser.
import { PRAYERS } from "./localDay";
import { timeZoneOf } from "./hours";
import { addDays, formatTime, METHODS, prayerTimes } from "./prayer";

const PAGE = "https://halal-world.co.in/prayer-calendar";
const LENGTH = 15 * 60 * 1000;

const KINDS = {
  prayers: PRAYERS,
  ramadan: [
    ["fajr", "Suhoor ends"],
    ["maghrib", "Iftar"],
  ],
};

export const listEvents = ({ city, days, kind, method, asr }) =>
  days.flatMap((day) => {
    const times = prayerTimes(city.coords, day, method, asr);
    return KINDS[kind].map(([key, title]) => ({ day, key, title, start: times[key] }));
  });

export const daysFrom = (start, count) => Array.from({ length: count }, (_, index) => addDays(start, index));

const pad = (number) => String(number).padStart(2, "0");
const toStamp = (date) => `${date.toISOString().slice(0, 19).replace(/[-:]/g, "")}Z`;
const toDay = (date) => `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
const escape = (text) => text.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");

// A line may hold 75 bytes, and goes on after a line break and a space.
const fold = (line) => line.match(/.{1,73}/gu).join("\r\n ");

// `reminder` is in minutes before, or null for none.
export const toCalendar = ({ city, events, kind, method, reminder = null }, now = new Date()) => {
  const timeZone = timeZoneOf(city);
  const name = kind === "ramadan" ? `Ramadan in ${city.name}` : `Prayer times in ${city.name}`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Halal World//Prayer times//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escape(name)}`,
    ...events.flatMap(({ day, key, title, start }) => [
      "BEGIN:VEVENT",
      // The same prayer keeps its id, so adding the file again doesn't double it.
      `UID:${toDay(day)}-${kind}-${key}-${city.id}@halal-world.co.in`,
      `DTSTAMP:${toStamp(now)}`,
      `DTSTART:${toStamp(start)}`,
      `DTEND:${toStamp(new Date(start.getTime() + LENGTH))}`,
      `SUMMARY:${escape(title)}`,
      `LOCATION:${escape(city.name)}`,
      `DESCRIPTION:${escape(
        `${formatTime(start, timeZone)} in ${city.name}. Calculated with the ${METHODS[method]} method, so your mosque can differ by a few minutes.\n${PAGE}`
      )}`,
      // Shown in the calendar without marking the person as busy.
      "TRANSP:TRANSPARENT",
      ...(reminder === null
        ? []
        : ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escape(title)}`, `TRIGGER:-PT${reminder}M`, "END:VALARM"]),
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
};
