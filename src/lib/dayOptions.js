import { daysFrom } from "./calendar";
import { formatDate } from "./prayer";

const DAYS_AHEAD = 365;
const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

// "2027-03-05", the same in every time zone.
export const toDayId = (date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");

// Noon on that day, or null when it isn't a real date.
export const fromDayId = (id) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(id)) return null;
  const [year, month, day] = id.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12);
  return toDayId(date) === id ? date : null;
};

// A year of days for a dropdown, by month.
export const dayOptions = (today) =>
  daysFrom(today, DAYS_AHEAD).map((date, index) => ({
    value: toDayId(date),
    label: index === 0 ? `Today, ${formatDate(date)}` : formatDate(date),
    group: monthName.format(date),
    date,
  }));
