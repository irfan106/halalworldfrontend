import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { QUESTIONS } from "../../data/questions";
import { PAGES } from "../../lib/pageMeta";
import { readJson } from "../../lib/storage";
import usePageTitle from "../../lib/usePageTitle";
import { RestaurantIcon, StoreIcon } from "../icons";
import CounterScene from "./CounterScene";
import Question from "./Question";
import "../explore/explore.css";

const QuestionsPage = () => {
  usePageTitle(PAGES["/trip/questions"].title);
  const [params] = useSearchParams();
  const code = [params.get("country"), readJson("halalworld.country", "")].find((key) => Object.keys(QUESTIONS).includes(key)) || "jp";
  const { name, lang, language, start, food, place } = QUESTIONS[code];

  return (
    <>
      <header className="explore-head explore-head--page">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>Questions to ask at a restaurant</h1>
            <p>In {language}, with the answers ready. Play one aloud, or show your screen and let the staff point.</p>
            <nav className="pills" aria-label="Language">
              {Object.entries(QUESTIONS).map(([key, item]) => (
                <Link key={key} to={`?country=${key}`} replace aria-current={key === code ? "page" : undefined}>
                  {item.language}
                </Link>
              ))}
            </nav>
          </div>
          <CounterScene />
        </div>
      </header>

      <div className="wrap ask">
        <section aria-labelledby="ask-start">
          <h2 id="ask-start">Start with this one</h2>
          <ul className="question-list question-list--main">
            <Question key={code} question={start} lang={lang} isMain />
          </ul>
        </section>
        <section aria-labelledby="ask-food">
          <h2 id="ask-food">About the food</h2>
          <ul className="question-list">
            {food.map((item) => <Question key={`${code}-${item.id}`} question={item} lang={lang} />)}
          </ul>
        </section>
        <section aria-labelledby="ask-place">
          <h2 id="ask-place">About the restaurant</h2>
          <ul className="question-list">
            {place.map((item) => <Question key={`${code}-${item.id}`} question={item} lang={lang} />)}
          </ul>
        </section>
        <section className="ask__next" aria-labelledby="ask-next">
          <div>
            <h2 id="ask-next">Where to ask less</h2>
            <p>Halal certified restaurants in {name} have answered most of this already.</p>
          </div>
          <div>
            <Link className="button button--primary" to={`/restaurants/${code}?only=certified`}>
              <RestaurantIcon />
              Halal certified places
            </Link>
            <Link className="button" to={`/trip/convenience-stores?country=${code}`}>
              <StoreIcon />
              Convenience store guide
            </Link>
          </div>
        </section>
        <p className="ask__note">
          We wrote these sentences ourselves, and a native speaker hasn't checked them yet. If one sounds odd,{" "}
          <Link to="/contact">tell us</Link>.
        </p>
      </div>
    </>
  );
};

export default QuestionsPage;
