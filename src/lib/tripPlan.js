// "My trip plan": saved places put into days. It lives in the browser, and a
// share link carries the whole plan after the "#", which is never sent to a server.
import { createStore } from "./createStore";
import { COUNTRIES } from "./countries";
import { fromDayId } from "./dayOptions";
import { addDays } from "./prayer";

export const MAX_DAYS = 30;
const MAX_IN_DAY = 20;
const NAME_LENGTH = 60;
const EMPTY = { name: "", start: "", days: [[]], places: {} };

const store = createStore("halalworld.tripPlan", EMPTY);

// `days` holds place ids and `places` what we knew about each when it was added,
// so the plan can be read without internet.
const tidy = (plan) => {
  const { name, start, days, places } = plan || EMPTY;
  const known = places || {};
  const kept = (Array.isArray(days) ? days : []).map((day) => (Array.isArray(day) ? day.filter((id) => known[id]) : []));
  const used = new Set(kept.flat());
  return {
    name: typeof name === "string" ? name.slice(0, NAME_LENGTH) : "",
    start: typeof start === "string" && fromDayId(start) ? start : "",
    days: kept.length > 0 ? kept : [[]],
    places: Object.fromEntries(Object.entries(known).filter(([id]) => used.has(id))),
  };
};

export const getPlan = () => tidy(store.get());
export const usePlan = () => tidy(store.useValue());
export const setPlan = (plan) => store.set(tidy(plan));
const change = (edit) => store.set((current) => tidy(edit(tidy(current))));

export const isEmptyPlan = ({ name, days }) => !name && days.every((day) => day.length === 0);
export const countPlaces = ({ days }) => new Set(days.flat()).size;

export const renamePlan = (name) => change((plan) => ({ ...plan, name }));
export const setStart = (start) => change((plan) => ({ ...plan, start }));
export const addDay = () => change((plan) => ({ ...plan, days: plan.days.length < MAX_DAYS ? [...plan.days, []] : plan.days }));
export const removeDay = (index) => change((plan) => ({ ...plan, days: plan.days.filter((_, day) => day !== index) }));

const withDay = (days, index, edit) => days.map((day, position) => (position === index ? edit(day) : day));

export const addToDay = (index, place) =>
  change((plan) => ({
    ...plan,
    days: withDay(plan.days, index, (day) => (day.includes(place.id) || day.length >= MAX_IN_DAY ? day : [...day, place.id])),
    places: { ...plan.places, [place.id]: place },
  }));

export const removeFromDay = (index, id) =>
  change((plan) => ({ ...plan, days: withDay(plan.days, index, (day) => day.filter((item) => item !== id)) }));

// One step earlier or later. Past the end of a day, it moves to the next one.
export const moveInPlan = (days, index, id, step) => {
  const day = days[index];
  const from = day.indexOf(id);
  const to = from + step;
  if (day[to] !== undefined) {
    return withDay(days, index, () => day.map((item, position) => (position === from ? day[to] : position === to ? id : item)));
  }
  const other = index + step;
  if (!days[other]) return days;
  return days.map((items, position) => {
    if (position === index) return items.filter((item) => item !== id);
    if (position !== other) return items;
    const rest = items.filter((item) => item !== id);
    return step > 0 ? [id, ...rest] : [...rest, id];
  });
};

export const movePlace = (index, id, step) => change((plan) => ({ ...plan, days: moveInPlan(plan.days, index, id, step) }));

export const dateOfDay = ({ start }, index) => (start ? addDays(fromDayId(start), index) : null);

// The link: days=rj66093f.rj66094a~mjosm-n12&from=2027-03-05&name=Japan&v=1
// Each place is a letter for its type, one for its country, then its id.
const TYPES = { r: "restaurants", m: "mosques" };
const LANDS = { j: "jp", k: "sk", c: "cand" };
const letterOf = (letters, value) => Object.keys(letters).find((letter) => letters[letter] === value);

export const toShareText = ({ name, start, days, places }) => {
  const text = days
    .map((day) => day.map((id) => `${letterOf(TYPES, places[id].type)}${letterOf(LANDS, places[id].country)}${id}`).join("."))
    .join("~");
  return [`days=${text}`, start && `from=${start}`, name && `name=${encodeURIComponent(name)}`, "v=1"].filter(Boolean).join("&");
};

export const sharePath = (plan) => `/saved/trip-plan#${toShareText(plan)}`;

// Anyone can write a link, so only what has the right shape is used.
export const fromShareText = (text) => {
  const params = new URLSearchParams(text.replace(/^#/, ""));
  if (!params.has("days")) return null;
  const days = params
    .get("days")
    .split("~")
    .slice(0, MAX_DAYS)
    .map((day) => {
      const found = day
        .split(".")
        .map((item) => item.match(/^([rm])([jkc])([\w-]{1,40})$/))
        .filter(Boolean)
        .map(([, type, land, id]) => ({ type: TYPES[type], country: LANDS[land], id }));
      return found.filter(({ id }, position) => found.findIndex((item) => item.id === id) === position).slice(0, MAX_IN_DAY);
    });
  const start = params.get("from") || "";
  return { name: (params.get("name") || "").slice(0, NAME_LENGTH), start: fromDayId(start) ? start : "", days };
};

// The lists a shared plan needs: [["restaurants", "jp"], ...]
export const listsFor = ({ days }) =>
  Object.values(TYPES).flatMap((type) =>
    Object.keys(COUNTRIES)
      .filter((country) => days.flat().some((item) => item.type === type && item.country === country))
      .map((country) => [type, country])
  );
