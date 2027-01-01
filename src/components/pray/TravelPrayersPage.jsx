import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BEHIND_IMAM, PLANE_TIPS, ROOTS, RULE_TITLES, SCHOOLS, UNITS } from "../../data/travelPrayers";
import { PAGES } from "../../lib/pageMeta";
import usePageTitle from "../../lib/usePageTitle";
import { AirportIcon, MosqueIcon, QiblaIcon } from "../icons";
import SuitcaseScene from "./SuitcaseScene";
import "../explore/explore.css";
import "./pray.css";

const Source = ({ source: [name, href] }) => (
  <a className="source" href={href} target="_blank" rel="noopener noreferrer">
    {name}
  </a>
);

const Notes = ({ items }) => (
  <ul className="note-cards">
    {items.map(({ title, text, source }) => (
      <li key={title}>
        <h3>{title}</h3>
        <p>{text}</p>
        <Source source={source} />
      </li>
    ))}
  </ul>
);

const TravelPrayersPage = () => {
  usePageTitle(PAGES["/travel-prayers"].title);
  const [params] = useSearchParams();
  const school = SCHOOLS.find(({ id }) => id === params.get("school")) || SCHOOLS[0];

  return (
    <>
      <header className="explore-head explore-head--page">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>Praying while you travel</h1>
            <p>When you may shorten or combine prayers. The schools differ, so choose the one you follow.</p>
            <nav className="pills" aria-label="School">
              {SCHOOLS.map(({ id, name }) => (
                <Link key={id} to={`?school=${id}`} replace state={{ keepScroll: true }} aria-current={id === school.id ? "page" : undefined}>
                  {name}
                </Link>
              ))}
            </nav>
          </div>
          <SuitcaseScene />
        </div>
      </header>

      <div className="wrap travel-prayers">
        <section aria-labelledby="school-title">
          <h2 id="school-title">{school.name}</h2>
          <dl className="rule-cards">
            {RULE_TITLES.map(([key, title]) => {
              const { answer, text, sources } = school[key];
              return (
                <div key={key}>
                  <dt>{title}</dt>
                  <dd>
                    <strong>{answer}</strong>
                    <p>{text}</p>
                    <p className="rule-cards__sources">
                      {sources.map((source) => <Source key={source[1]} source={source} />)}
                    </p>
                  </dd>
                </div>
              );
            })}
          </dl>
          <div className="trip-example">
            <h3>For example: seven nights in Tokyo, then three in Kyoto</h3>
            <p>{school.example}</p>
          </div>
        </section>

        <section aria-labelledby="units-title">
          <h2 id="units-title">What gets shorter</h2>
          <p>
            Only the prayers of four units (rak'ahs) become two. Fajr and Maghrib stay the same.
            {school.combines
              ? " Dhuhr can go with Asr, and Maghrib with Isha. No other pairs."
              : ""}
          </p>
          <ol className="units">
            {UNITS.map(([name, home, away]) => (
              <li key={name} className={home === away ? undefined : "units__short"}>
                <span>{name}</span>
                <strong>{away}</strong>
                <span>{home === away ? "No change" : `Instead of ${home}`}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="compare-title">
          <h2 id="compare-title">All five side by side</h2>
          <div className="school-table" role="region" aria-labelledby="compare-title" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">School</th>
                  {RULE_TITLES.map(([key, title]) => <th key={key} scope="col">{title}</th>)}
                </tr>
              </thead>
              <tbody>
                {SCHOOLS.map((item) => (
                  <tr key={item.id} className={item.id === school.id ? "is-chosen" : undefined}>
                    <th scope="row">{item.name}</th>
                    {RULE_TITLES.map(([key]) => <td key={key}>{item[key].answer}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            <strong>Behind a local imam:</strong> our Hanafi and Hanbali sources say to pray all four units with him (
            <Source source={BEHIND_IMAM[0]} />, <Source source={BEHIND_IMAM[1]} />). We didn't find a clear source for the
            other schools, so ask the imam.
          </p>
        </section>

        <section aria-labelledby="plane-title">
          <h2 id="plane-title">On a plane</h2>
          <Notes items={PLANE_TIPS} />
        </section>

        <section aria-labelledby="roots-title">
          <h2 id="roots-title">Where this comes from</h2>
          <Notes items={ROOTS} />
          <p>
            This page sums up what the linked sources say. It isn't a fatwa, and scholars within one school can differ too.
            For your own trip, ask an imam you trust.
          </p>
          <div className="pray-links">
            <Link className="button" to="/mosques">
              <MosqueIcon />
              Find a mosque
            </Link>
            <Link className="button" to="/qibla">
              <QiblaIcon />
              Qibla
            </Link>
            <Link className="button" to="/trip/airports">
              <AirportIcon />
              Airport prayer rooms
            </Link>
          </div>
        </section>
      </div>
    </>
  );
};

export default TravelPrayersPage;
