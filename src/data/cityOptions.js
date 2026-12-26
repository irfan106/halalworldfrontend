import { COUNTRIES } from "../lib/countries";
import { CITIES } from "./cities";

export const CITY_OPTIONS = CITIES.map(({ id, name, country }) => ({
  value: id,
  label: name,
  group: COUNTRIES[country].name,
}));
