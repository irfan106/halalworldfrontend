// The lists of places, ready to show. scripts/create-pages.js writes them when
// the site is built, so a visitor's phone doesn't wait for the database or tidy
// the records itself. Corrections from the admin page are laid over them.
export const listFile = (type, country) => `/lists/${type}-${country}.json`;
export const E_NUMBERS_FILE = "/lists/e-numbers.json";

const FACT_KEYS = ["certified", "pork", "alcohol", "prayerRoom", "muslimMenu"];
const NO_FACTS = Object.fromEntries(FACT_KEYS.map((key) => [key, "unknown"]));

// What a place without details looks like. Only what differs is in the file.
const BLANK = {
  localName: "",
  area: "",
  towns: [],
  address: "",
  description: "",
  foods: [],
  station: "",
  website: "",
  phone: "",
  image: "",
  seats: "",
  coords: null,
  isApproximate: false,
  hours: null,
  hoursUrl: "",
  localAddress: "",
  sharesText: false,
};

const isSame = (one, other) => JSON.stringify(one) === JSON.stringify(other);

export const toListRow = ({ type, country, facts, ...place }) => {
  const row = Object.fromEntries(Object.entries(place).filter(([key, value]) => !(key in BLANK && isSame(value, BLANK[key]))));
  const stated = Object.entries(facts).filter(([, value]) => value !== "unknown");
  return stated.length > 0 ? { ...row, facts: Object.fromEntries(stated) } : row;
};

export const fromListRow = (row, type, country) => ({
  type,
  country,
  ...BLANK,
  ...row,
  facts: { ...NO_FACTS, ...row.facts },
});
