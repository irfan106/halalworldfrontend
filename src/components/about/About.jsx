import React from "react";
import { Link } from "react-router-dom";
import usePageTitle from "../../lib/usePageTitle";
import "./about.css";

const TERMS = [
  ["Halal certified", "The listing says the place holds a halal certificate. Ask to see it if that matters to you."],
  ["Not certified", "No certificate is listed. The food may still be suitable, so ask what they serve."],
  ["Muslim menu", "Some dishes are prepared for Muslim guests, though other dishes may not be halal."],
  ["Serves pork or alcohol", "It's sold on the premises. Ask about separate kitchens and utensils."],
  ["Not stated", "We don't know. We'd rather say so than guess."],
];

const ADDITIVES = [
  ["halal", "Halal", "Generally accepted as halal."],
  ["depends", "Depends on source", "Usually halal, but not when it's made with alcohol, pork or another source the note describes."],
  ["doubtful", "Doubtful", "Can come from halal or haram sources, and the label won't tell you which."],
  ["haram", "Haram", "Listed as not permitted. Scholars differ on some, and the note says where that applies."],
];

const About = () => {
  usePageTitle("About");
  return (
    <div className="wrap about">
      <header className="page-head">
        <h1>About Halal World</h1>
        <p>
          Eating and praying away from home shouldn't take an evening of research. Halal World puts
          halal restaurants, mosques and prayer rooms in Japan, South Korea and Canada in one place,
          with the details that help you decide.
        </p>
      </header>

      <section>
        <h2>What the restaurant details mean</h2>
        <dl className="about__terms">
          {TERMS.map(([term, meaning]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2>What the additive statuses mean</h2>
        <dl className="about__terms">
          {ADDITIVES.map(([key, term, meaning]) => (
            <div key={key}>
              <dt>
                <span className={`mark mark--${key}`}>{term}</span>
              </dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2>Where the information comes from</h2>
        <p>
          Restaurant and mosque details come from our own listings. Map positions, shops and
          most opening hours come from{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
            OpenStreetMap contributors
          </a>
          , matched by address, so a pin can be a street away. Other hours come from the
          restaurant's own website. We show hours, Friday prayer times and certifiers only where we
          have a source.
        </p>
        <p>
          We don't certify anything ourselves. The stamp in our logo is our name, not a halal
          certificate, and it doesn't vouch for any place listed here.
        </p>
      </section>

      <section>
        <h2>Your location and settings</h2>
        <p>
          "Near me" uses your location only while the page is open. We don't store it or send it
          anywhere. Saved places, halal rules and recently viewed places stay in your browser.
        </p>
      </section>

      <section>
        <h2>Help keep it accurate</h2>
        <p>
          Restaurants close, menus change and certificates expire. Use this site as a starting point
          and confirm with the place itself. If you find something wrong, <Link to="/contact?type=correction">report a mistake</Link>,
          or <Link to="/contact?type=addition">suggest a place</Link> we don't have.
        </p>
      </section>
    </div>
  );
};

export default About;
