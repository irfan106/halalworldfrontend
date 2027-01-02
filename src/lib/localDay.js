import { timeZoneOf } from "./hours";
import { dateAt, defaultMethod, formatTime, prayerTimes } from "./prayer";
import { t } from "./i18n";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

export const PRAYERS = [
  ["fajr", t("Fajr")],
  ["dhuhr", t("Dhuhr")],
  ["asr", t("Asr")],
  ["maghrib", t("Maghrib")],
  ["isha", t("Isha")],
];

const between = (now, start, end) => Math.min(1, Math.max(0, (now - start) / (end - start)));

// What the sky and the prayer timetable look like in a city right now.
export const localDay = (city, now = new Date()) => {
  const timeZone = timeZoneOf(city);
  const timesFor = (offset) => prayerTimes(city.coords, dateAt(timeZone, offset, now), defaultMethod(city.country));
  const today = timesFor(0);

  const upcoming = PRAYERS.find(([key]) => today[key] > now);
  const next = upcoming
    ? { name: upcoming[1], at: today[upcoming[0]] }
    : { name: t("Fajr"), at: timesFor(1).fajr, isTomorrow: true };

  let phase = "day";
  if (now < today.fajr || now >= today.isha) phase = "night";
  else if (now < today.sunrise.getTime() + 40 * MINUTE) phase = "dawn";
  else if (now >= today.maghrib.getTime() - 50 * MINUTE) phase = "sunset";

  // How far the sun, or the moon, has travelled across the sky, from 0 to 1.
  const isDark = now < today.sunrise || now >= today.maghrib;
  const lastSunset = now < today.sunrise ? today.maghrib.getTime() - DAY : today.maghrib;
  const nextSunrise = now < today.sunrise ? today.sunrise : today.sunrise.getTime() + DAY;

  return {
    phase,
    isDark,
    progress: isDark ? between(now, lastSunset, nextSunrise) : between(now, today.sunrise, today.maghrib),
    clock: formatTime(now, timeZone),
    next: { ...next, time: formatTime(next.at, timeZone), minutes: Math.max(1, Math.ceil((next.at - now) / MINUTE)) },
    prayers: PRAYERS.map(([key, name]) => ({ name, time: formatTime(today[key], timeZone), isPast: today[key] <= now })),
  };
};

export const describeWait = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && t("{hours} h", { hours }), rest && t("{rest} min", { rest })].filter(Boolean).join(" ");
};
