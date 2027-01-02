import { Coordinates, Qibla } from "adhan";
import { t } from "./i18n";

export const KAABA = { lat: 21.4225, lng: 39.8262 };

// Degrees clockwise from true north, along the shortest way around the globe.
export const qiblaBearing = ({ lat, lng }) => Qibla(new Coordinates(lat, lng));

const POINTS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];

// "North-east", or "Between west and north-west" when it's halfway.
export const describeBearing = (bearing) => {
  const sixteenth = Math.round(bearing / 22.5) % 16;
  const first = POINTS[Math.floor(sixteenth / 2)];
  const text = sixteenth % 2 === 0 ? first : `between ${first} and ${POINTS[((sixteenth + 1) / 2) % 8]}`;
  return t(text[0].toUpperCase() + text.slice(1));
};

// Where it is on a clock face with north at 12.
export const clockHour = (bearing) => Math.round(bearing / 30) % 12 || 12;

export const describeTurn = (bearing) => {
  const degrees = Math.round(bearing);
  return degrees <= 180 ? t("turn {degrees}° to your right", { degrees }) : t("turn {value}° to your left", { value: 360 - degrees });
};
