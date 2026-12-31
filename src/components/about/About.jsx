import React from "react";
import BookmarkIcon from "@mui/icons-material/BookmarkBorder";
import HistoryIcon from "@mui/icons-material/History";
import LocationIcon from "@mui/icons-material/MyLocation";
import RulesIcon from "@mui/icons-material/Tune";
import { PAGES } from "../../lib/pageMeta";
import { VERDICTS } from "../../lib/additives";
import usePageTitle from "../../lib/usePageTitle";
import { COUNTS_VISITS } from "../../lib/visits";
import Contribute from "../home/Contribute";
import { FactIcon, MuslimMenuIcon } from "../icons";
import VerdictIcon from "../ingredients/VerdictIcon";
import PassportScene from "./PassportScene";
import SourceArt from "./SourceArt";
import "../explore/explore.css";
import "./about.css";

const TERMS = [
  {
    tone: "good",
    icon: <FactIcon fact="certified" value="yes" />,
    term: "Halal certified",
    meaning: "The listing says the place holds a halal certificate. Ask to see it if that matters to you.",
  },
  {
    tone: "good",
    icon: <MuslimMenuIcon />,
    term: "Muslim menu",
    meaning: "Some dishes are prepared for Muslim guests, though other dishes may not be halal.",
  },
  {
    tone: "neutral",
    icon: <FactIcon fact="certified" value="no" />,
    term: "Not certified",
    meaning: "No certificate is listed. The food may still be suitable, so ask what they serve.",
  },
  {
    tone: "warn",
    icon: <FactIcon fact="alcohol" value="yes" />,
    term: "Serves pork or alcohol",
    meaning: "It's sold on the premises. Ask about separate kitchens and utensils.",
  },
  {
    tone: "unknown",
    icon: <VerdictIcon status="depends" />,
    term: "Not stated",
    meaning: "We don't know. We'd rather say so than guess.",
  },
];

const ADDITIVES = [
  ["halal", "good", "Generally accepted as halal."],
  ["depends", "warn", "Usually halal, but not when it's made with alcohol, pork or another source the note describes."],
  ["doubtful", "warn", "Can come from halal or haram sources, and the label won't tell you which."],
  ["haram", "bad", "Listed as not permitted. Scholars differ on some, and the note says where that applies."],
].map(([status, tone, meaning]) => ({
  tone,
  icon: <VerdictIcon status={status} />,
  term: VERDICTS[status],
  meaning,
}));

const KEPT = [
  [LocationIcon, "Your location", "Used only while the page is open. We don't store it or send it anywhere."],
  [BookmarkIcon, "Saved places", "Kept in your browser until you clear its data."],
  [RulesIcon, "Your halal rules", "Kept in your browser, along with your text size."],
  [HistoryIcon, "Recently viewed", "Only the last six, kept in your browser."],
];

// Each word wears the colour it has on the site.
const Terms = ({ items, className }) => (
  <dl className={`terms ${className}`}>
    {items.map(({ tone, icon, term, meaning }) => (
      <div key={term} className={`term term--${tone}`}>
        <dt>
          {icon}
          {term}
        </dt>
        <dd>{meaning}</dd>
      </div>
    ))}
  </dl>
);

const About = () => {
  usePageTitle(PAGES["/about"].title);
  return (
    <>
      <header className="explore-head explore-head--page">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>About Halal World</h1>
            <p>
              Eating and praying away from home shouldn't take an evening of research. Here are halal restaurants,
              mosques and prayer rooms in Japan, South Korea and Canada, with the details that help you decide.
            </p>
          </div>
          <PassportScene />
        </div>
      </header>

      <div className="wrap about">
        <section aria-labelledby="terms-title">
          <h2 id="terms-title">What the restaurant labels mean</h2>
          <Terms items={TERMS} className="terms--five" />
        </section>

        <section aria-labelledby="additives-title">
          <h2 id="additives-title">What the ingredient labels mean</h2>
          <Terms items={ADDITIVES} className="terms--four" />
        </section>

        <section className="no-certificate" aria-labelledby="certify-title">
          <div>
            <h2 id="certify-title">We don't certify anything ourselves</h2>
            <p>
              The stamp in our logo says halal because that's our name. It isn't a halal certificate, and it doesn't
              vouch for any place listed here.
              Restaurants close, menus change and certificates expire, so confirm with the place itself.
            </p>
          </div>
          <img className="no-certificate__stamp" src="/stamp-light.svg" alt="" />
        </section>

        <section aria-labelledby="sources-title">
          <h2 id="sources-title">Where the information comes from</h2>
          <ul className="sources">
            <li>
              <SourceArt source="listings" />
              <h3>Our own listings</h3>
              <p>Restaurant and mosque details.</p>
            </li>
            <li>
              <SourceArt source="map" />
              <h3>
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
                  OpenStreetMap contributors
                </a>
              </h3>
              <p>
                Map positions, shops, most opening hours, most places in Canada and some in Japan and South Korea. Volunteers add these, so a pin can be a
                street away and halal food there has no certificate behind it.
              </p>
            </li>
            <li>
              <SourceArt source="website" />
              <h3>Restaurants' own websites</h3>
              <p>Other opening hours, and most phone numbers in Japan.</p>
            </li>
          </ul>
          <p className="about__note">
            We show hours, Friday prayer times and certifiers only where we have a source.
          </p>
        </section>

        <section aria-labelledby="privacy-title">
          <h2 id="privacy-title">What stays on your device</h2>
          <ul className="kept">
            {KEPT.map(([Icon, title, text]) => (
              <li key={title}>
                <Icon aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
          {COUNTS_VISITS && (
            <p className="about__note">
              We count visits with{" "}
              <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener noreferrer">
                GoatCounter
              </a>
              , without cookies. It counts the page, the site you came from, your country, language, browser and screen
              size, and doesn't store your IP address. What you type in search isn't sent.
            </p>
          )}
        </section>
      </div>
      <Contribute className="wrap about__contribute" />
    </>
  );
};

export default About;
