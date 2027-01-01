import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import DownloadIcon from "@mui/icons-material/FileDownloadOutlined";
import { CITIES } from "../../data/cities";
import { CITY_OPTIONS } from "../../data/cityOptions";
import { daysFrom, listEvents, toCalendar } from "../../lib/calendar";
import { timeZoneOf } from "../../lib/hours";
import { PAGES } from "../../lib/pageMeta";
import { addDays, ASR_TIMES, dateAt, defaultMethod, formatDate, formatTime, METHODS, ramadanDates } from "../../lib/prayer";
import { readJson } from "../../lib/storage";
import usePageTitle from "../../lib/usePageTitle";
import Dropdown from "../controls/Dropdown";
import { CountryScene } from "../home/HeroScene";
import { MosqueIcon, RamadanIcon } from "../icons";
import "../explore/explore.css";
import "./pray.css";

const KINDS = [
  { key: "prayers", label: "Five daily prayers", Icon: MosqueIcon },
  { key: "ramadan", label: "Ramadan", Icon: RamadanIcon },
];
const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }));
const METHOD_OPTIONS = toOptions(METHODS);
const ASR_OPTIONS = toOptions(ASR_TIMES);
const LENGTHS = [["3", "3 days"], ["7", "1 week"], ["14", "2 weeks"], ["30", "30 days"]].map(([value, label]) => ({ value, label }));
const REMINDERS = [["none", "No reminder"], ["0", "At the time"], ["10", "10 minutes before"], ["30", "30 minutes before"]].map(
  ([value, label]) => ({ value, label })
);
const DAYS_AHEAD = 365;

const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const toId = (date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");

const save = (text, name) => {
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Some phones read the file a moment later.
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};

const PrayerCalendarPage = () => {
  usePageTitle(PAGES["/prayer-calendar"].title);
  const [params, setParams] = useSearchParams();
  const [fallback] = useState(() => {
    const last = readJson("halalworld.country", "jp");
    return CITIES.find(({ country }) => country === last) || CITIES[0];
  });
  const city = CITIES.find(({ id }) => id === params.get("city")) || fallback;
  const kind = params.get("show") === "ramadan" ? "ramadan" : "prayers";
  const method = METHODS[params.get("method")] ? params.get("method") : defaultMethod(city.country);
  const [length, setLength] = useState("7");
  const [reminder, setReminder] = useState("none");
  const [asr, setAsr] = useState("standard");
  const [startId, setStartId] = useState("");
  const [saved, setSaved] = useState("");

  const timeZone = timeZoneOf(city);
  const todayTime = dateAt(timeZone).getTime();
  const starts = useMemo(
    () =>
      daysFrom(new Date(todayTime), DAYS_AHEAD).map((date, index) => ({
        value: toId(date),
        label: index === 0 ? `Today, ${formatDate(date)}` : formatDate(date),
        group: monthName.format(date),
        date,
      })),
    [todayTime]
  );
  const start = starts.find(({ value }) => value === startId) || starts[0];
  const days = useMemo(() => {
    if (kind === "prayers") return daysFrom(start.date, Number(length));
    // Days of Ramadan that have passed are no use in a calendar.
    return ramadanDates(new Date(todayTime)).days.filter((day) => day.getTime() >= todayTime);
  }, [kind, start, length, todayTime]);
  const events = useMemo(() => listEvents({ city, days, kind, method, asr }), [city, days, kind, method, asr]);
  const firstDay = events.filter(({ day }) => day === days[0]);
  const last = days[days.length - 1];
  const choices = [city.id, kind, method, asr, reminder, toId(days[0]), days.length].join();

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => next.set(key, value));
    setParams(next, { replace: true, state: { keepScroll: true } });
  };
  const download = () => {
    const minutes = reminder === "none" ? null : Number(reminder);
    save(
      toCalendar({ city, events, kind, method, reminder: minutes }),
      `${kind === "ramadan" ? "ramadan" : "prayer-times"}-${city.id}-${toId(days[0])}.ics`
    );
    setSaved(choices);
  };

  return (
    <>
      <header className="explore-head explore-head--page">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>Prayer times for your calendar</h1>
            <p>Choose your city and dates, download one file, and open it in your calendar. No account needed.</p>
            <div className="pills" role="group" aria-label="What to add">
              {KINDS.map(({ key, label, Icon }) => (
                <button key={key} type="button" aria-pressed={key === kind} onClick={() => update({ show: key })}>
                  <Icon />
                  {label}
                </button>
              ))}
            </div>
          </div>
          <CountryScene country={city.country} />
        </div>
      </header>

      <div className="wrap prayer-calendar">
        <section className="calendar-form" aria-labelledby="calendar-choices">
          <h2 id="calendar-choices">Your trip</h2>
          <div className="calendar-form__fields">
            <Dropdown label="City" options={CITY_OPTIONS} value={city.id} onChange={(value) => update({ city: value })} />
            {kind === "prayers" && (
              <>
                <Dropdown label="First day" options={starts} value={start.value} onChange={setStartId} />
                <Dropdown label="How long" options={LENGTHS} value={length} onChange={setLength} />
              </>
            )}
            <Dropdown label="Reminder" options={REMINDERS} value={reminder} onChange={setReminder} />
            <Dropdown label="Calculation method" options={METHOD_OPTIONS} value={method} onChange={(value) => update({ method: value })} />
            {kind === "prayers" && <Dropdown label="Asr time" options={ASR_OPTIONS} value={asr} onChange={setAsr} />}
          </div>
        </section>

        <section className="calendar-sheet" aria-labelledby="calendar-preview">
          <h2 id="calendar-preview">{formatDate(days[0])}</h2>
          <p>{`First of ${days.length} ${days.length === 1 ? "day" : "days"}, until ${formatDate(last)}`}</p>
          <ol>
            {firstDay.map(({ key, title, start: at }) => (
              <li key={key}>
                <span>{title}</span>
                <strong>{formatTime(at, timeZone)}</strong>
              </li>
            ))}
          </ol>
          <button type="button" className="button button--primary" onClick={download}>
            <DownloadIcon aria-hidden="true" />
            Download calendar file
          </button>
          <p role="status">{saved === choices ? "Downloaded. Open the file to add it." : `${events.length} entries in ${city.name}'s own time.`}</p>
          {kind === "ramadan" && (
            <p>{`The moon sighting can move Ramadan by a day. Eid should be around ${formatDate(addDays(last, 1))}.`}</p>
          )}
        </section>

        <section className="calendar-help" aria-labelledby="calendar-help">
          <h2 id="calendar-help">Add the file</h2>
          <ul className="note-cards">
            <li>
              <h3>iPhone, iPad or Mac</h3>
              <p>Open the downloaded file, then choose to add all the events.</p>
            </li>
            <li>
              <h3>Google Calendar</h3>
              <p>On a computer, open Settings, then Import & export, and choose the file. It shows on your phone afterwards.</p>
              <a className="source" href="https://support.google.com/calendar/answer/37118" target="_blank" rel="noopener noreferrer">
                Google's steps
              </a>
            </li>
            <li>
              <h3>Easy to remove later</h3>
              <p>Make a new calendar called “Trip prayers” and add the file there. After the trip, delete that calendar.</p>
            </li>
          </ul>
          <p>
            Times are for the city centre, and mosques can differ by a few minutes. The file is made on your device.{" "}
            {kind === "ramadan" ? (
              <Link to={`/trip/ramadan?city=${city.id}&method=${method}`}>{`See Ramadan in ${city.name}, day by day`}</Link>
            ) : (
              <Link to="/travel-prayers">When you may shorten or combine</Link>
            )}
          </p>
        </section>
      </div>
    </>
  );
};

export default PrayerCalendarPage;
