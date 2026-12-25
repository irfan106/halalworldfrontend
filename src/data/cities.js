// City centres, used for prayer times and as a start when location is off.
const city = (id, name, country, lat, lng, area) => ({ id, name, country, area, coords: { lat, lng } });

export const CITIES = [
  city("tokyo", "Tokyo", "jp", 35.681, 139.767, "Tokyo"),
  city("osaka", "Osaka", "jp", 34.702, 135.495, "Osaka"),
  city("kyoto", "Kyoto", "jp", 34.985, 135.758, "Kyoto"),
  city("nagoya", "Nagoya", "jp", 35.171, 136.882, "Aichi"),
  city("fukuoka", "Fukuoka", "jp", 33.59, 130.421, "Fukuoka"),
  city("hiroshima", "Hiroshima", "jp", 34.397, 132.475, "Hiroshima"),
  city("sapporo", "Sapporo", "jp", 43.068, 141.351, "Hokkaido"),
  city("naha", "Naha", "jp", 26.212, 127.679, "Okinawa"),
  city("seoul", "Seoul", "sk", 37.566, 126.978, "Seoul"),
  city("busan", "Busan", "sk", 35.115, 129.041, "Busan"),
  city("incheon", "Incheon", "sk", 37.456, 126.705, "Incheon"),
  city("daegu", "Daegu", "sk", 35.871, 128.602, "Daegu"),
  city("jeju", "Jeju", "sk", 33.5, 126.531, "Jeju-do"),
  city("toronto", "Toronto", "cand", 43.653, -79.383, "Ontario"),
  city("ottawa", "Ottawa", "cand", 45.421, -75.697, "Ontario"),
  city("montreal", "Montreal", "cand", 45.502, -73.567, "Quebec"),
  city("calgary", "Calgary", "cand", 51.045, -114.057, "Alberta"),
  city("edmonton", "Edmonton", "cand", 53.546, -113.494, "Alberta"),
  city("vancouver", "Vancouver", "cand", 49.283, -123.121, "British Columbia"),
];
