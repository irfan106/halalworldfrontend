import React from "react";
import { Link } from "react-router-dom";
import { GUIDES } from "../../data/guides";
import usePageTitle from "../../lib/usePageTitle";
import CityArt from "./CityArt";
import "./trip.css";

const TOOLS = [
  ["/trip/route", "Food along your route", "Tokyo to Kyoto, Seoul to Busan. See where to eat and pray at each stop."],
  ["/trip/ramadan", "Ramadan times", "Suhoor and iftar for 19 cities, with places to eat nearby."],
  ["/trip/airports", "Airport prayer rooms", "Which terminal, which floor, and halal food before you fly."],
  ["/trip/convenience-stores", "Convenience store guide", "What to look for on the label in Japan and Korea."],
];

export const GuideCards = () => (
  <ul className="guide-cards">
    {GUIDES.map((guide) => (
      <li key={guide.id}>
        <CityArt scene={guide.id} />
        <h3>
          <Link to={`/trip/guides/${guide.id}`}>{guide.title}</Link>
        </h3>
        <p>{guide.summary}</p>
      </li>
    ))}
  </ul>
);

export const TripTools = () => (
  <ul className="trip-tools">
    {TOOLS.map(([to, title, text]) => (
      <li key={to}>
        <h3>
          <Link to={to}>{title}</Link>
        </h3>
        <p>{text}</p>
      </li>
    ))}
  </ul>
);

const TripPage = () => {
  usePageTitle("Plan a trip");
  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Plan a trip</h1>
        <p>Work out meals and prayers before you leave, so the day itself is easy.</p>
      </header>
      <TripTools />
      <section className="trip-guides">
        <h2>City guides</h2>
        <GuideCards />
      </section>
    </div>
  );
};

export default TripPage;
