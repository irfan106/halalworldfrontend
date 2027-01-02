// Opening hours as they are typed on the admin page: "11:00-14:30, 17:00-22:00",
// "closed" or "24 hours". A close time before the open time is after midnight.
import { formatMinutes } from "./hours";

const DAY = 1440;
const TIME = "(\\d{1,2})[:.](\\d{2})";
const SPAN = new RegExp(`^${TIME}\\s*(?:-|–|to)\\s*${TIME}$`);

const toMinutes = (hours, minutes) => {
  const total = Number(hours) * 60 + Number(minutes);
  return Number(minutes) < 60 && total <= DAY ? total : NaN;
};

// Null when it can't be read.
export const readDay = (text) => {
  const value = text.trim().toLowerCase();
  if (value === "" || value === "closed") return [];
  if (/^(open )?24 ?h(ours)?$/.test(value)) return [[0, DAY]];
  const spans = value.split(",").map((part) => {
    const match = part.trim().match(SPAN);
    if (!match) return null;
    const open = toMinutes(match[1], match[2]);
    const close = toMinutes(match[3], match[4]);
    if (Number.isNaN(open) || Number.isNaN(close) || open === close) return null;
    return [open, close < open ? close + DAY : close];
  });
  return spans.includes(null) ? null : spans;
};

export const writeDay = (spans) =>
  spans.length === 0
    ? "closed"
    : spans.map(([open, close]) => (close - open >= DAY ? "24 hours" : `${formatMinutes(open)}-${close === DAY ? "24:00" : formatMinutes(close)}`)).join(", ");
