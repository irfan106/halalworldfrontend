import React from "react";
import { Link } from "react-router-dom";
import heroFood from "../../assets/hero-food.jpg";
import { COUNTRIES } from "../../lib/countries";
import usePageTitle from "../../lib/usePageTitle";
import HomeSearch from "./HomeSearch";
import LabelTeaser from "./LabelTeaser";
import "./home.css";

const POPULAR = [
  ["Tokyo", "/restaurants/jp?area=Tokyo"],
  ["Osaka", "/restaurants/jp?area=Osaka"],
  ["Kyoto", "/restaurants/jp?area=Kyoto"],
  ["Seoul", "/restaurants/sk?area=Seoul"],
  ["Ontario", "/restaurants/cand?area=Ontario"],
];

const CountryCard = ({ country, large }) => (
  <article className={large ? "country country--large" : "country"}>
    <img src={country.photo} alt={country.photoAlt} />
    <div className="country__text">
      <h3>{country.name}</h3>
      <ul>
        <li>
          <Link to={`/restaurants/${country.code}`}>{country.restaurants}</Link>
        </li>
        <li>
          <Link to={`/mosques/${country.code}`}>{country.prayer}</Link>
        </li>
      </ul>
    </div>
  </article>
);

const Home = () => {
  usePageTitle("");
  return (
    <>
      <section className="hero">
        <div className="hero__content">
          <h1>Halal food and a place to pray, wherever you land</h1>
          <p className="hero__lead">
            Search restaurants and prayer spaces in Japan, South Korea and Canada. See what's
            certified, what's served and which station is closest before you go.
          </p>
          <HomeSearch />
          <p className="hero__popular">
            <span>Popular:</span>
            {POPULAR.map(([label, to]) => (
              <Link key={label} to={to}>
                {label}
              </Link>
            ))}
          </p>
        </div>
        <div className="hero__photo">
          <img src={heroFood} alt="Naan, biryani, cauliflower curry and samosas on a shared table" />
        </div>
      </section>

      <section className="wrap home-section">
        <h2>Choose a country</h2>
        <div className="countries">
          <CountryCard country={COUNTRIES.jp} large />
          <CountryCard country={COUNTRIES.sk} />
          <CountryCard country={COUNTRIES.cand} />
        </div>
      </section>

      <LabelTeaser />

      <section className="wrap home-section contribute">
        <div>
          <h2>Know a place we're missing?</h2>
          <p>
            Tell us about a restaurant or prayer room, or fix a detail that's out of date. It helps
            the next traveller.
          </p>
        </div>
        <div className="contribute__actions">
          <Link className="button button--primary" to="/contact?type=addition">
            Suggest a place
          </Link>
          <Link className="button" to="/contact?type=correction">
            Report a mistake
          </Link>
        </div>
      </section>
    </>
  );
};

export default Home;
