import React, { useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CloseIcon from "@mui/icons-material/Close";
import FullScreenIcon from "@mui/icons-material/Fullscreen";
import { STORE_WORDS } from "../../data/storeWords";
import { PAGES } from "../../lib/pageMeta";
import usePageTitle from "../../lib/usePageTitle";
import { IngredientsIcon } from "../icons";
import ProductArt from "./ProductArt";
import StoreScene from "./StoreScene";
import "../explore/explore.css";
import "./store-guide.css";

const splitEnd = (word) => word.match(/^(.*?)([、,・／]?)$/).slice(1);

const Sentence = ({ children }) =>
  children.split("|").map((part, index) => (
    <React.Fragment key={part}>
      {index > 0 && <wbr />}
      {part}
    </React.Fragment>
  ));

// The back of a packet, with the English under every word.
const ExampleLabel = ({ guide }) => (
  <figure className="back-label">
    <div>
      <p className="back-label__heading" lang={guide.lang}>{guide.heading}</p>
      <ul>
        {guide.example.map(([printed, meaning, status]) => {
          const [word, end] = splitEnd(printed);
          return (
            <li key={printed}>
              <span lang={guide.lang}>
                {status ? <mark className={`mark mark--${status}`}>{word}</mark> : word}
                {end}
              </span>
              <small>{meaning}</small>
            </li>
          );
        })}
      </ul>
    </div>
    <figcaption>A made-up label for biscuits</figcaption>
  </figure>
);

const Shelf = ({ id, title, text, words, lang }) => (
  <section className={`shelf shelf--${id}`} aria-labelledby={`shelf-${id}`}>
    <h2 id={`shelf-${id}`}>{title}</h2>
    <p>{text}</p>
    <ul>
      {words.map(([word, meaning, kind]) => (
        <li key={word}>
          <ProductArt kind={kind} />
          <div className="shelf__tag">
            <strong lang={lang}>
              {word.split(" / ").map((part) => <span key={part}>{part}</span>)}
            </strong>
            <span>{meaning}</span>
          </div>
        </li>
      ))}
    </ul>
  </section>
);

// A question that fills the screen, with answers the staff can point at.
const Question = ({ phrase, meaning, answers, lang }) => {
  const dialog = useRef(null);
  return (
    <li>
      <p className="question__bubble">
        <strong lang={lang}><Sentence>{phrase}</Sentence></strong>
        <span>{meaning}</span>
      </p>
      <button type="button" className="button button--primary" onClick={() => dialog.current.showModal()}>
        <FullScreenIcon aria-hidden="true" />
        Show full screen
      </button>
      <dialog ref={dialog} className="question-card" aria-label={meaning}>
        <button type="button" className="menu-button question-card__close" aria-label="Close" onClick={() => dialog.current.close()}>
          <CloseIcon />
        </button>
        <p className="question-card__phrase" lang={lang}><Sentence>{phrase}</Sentence></p>
        <p>{meaning}</p>
        <ul>
          {answers.map(([answer, english]) => (
            <li key={answer}>
              <strong lang={lang}><Sentence>{answer}</Sentence></strong>
              <span>{english}</span>
            </li>
          ))}
        </ul>
      </dialog>
    </li>
  );
};

const StoreGuidePage = () => {
  usePageTitle(PAGES["/trip/convenience-stores"].title);
  const [params] = useSearchParams();
  const code = STORE_WORDS[params.get("country")] ? params.get("country") : "jp";
  const guide = STORE_WORDS[code];

  return (
    <>
      <header className="explore-head store-head">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>Convenience store guide</h1>
            <p>Few snacks in {guide.name} carry a halal mark, so the label is your best guide.</p>
            <nav className="pills" aria-label="Country">
              {Object.entries(STORE_WORDS).map(([key, { name }]) => (
                <Link key={key} to={`?country=${key}`} replace aria-current={key === code ? "page" : undefined}>
                  {name}
                </Link>
              ))}
            </nav>
          </div>
          <StoreScene />
        </div>
      </header>

      <div className="wrap store-guide">
        <section className="find-line" aria-labelledby="find-line">
          <div>
            <h2 id="find-line">Turn the packet over</h2>
            <p>
              Ingredients are listed under <strong lang={guide.lang}>{guide.heading}</strong>. {guide.where}
            </p>
            <ul>
              <li><span className="mark mark--haram">Red</span> Put it back</li>
              <li><span className="mark mark--warning">Yellow</span> Check further</li>
            </ul>
          </div>
          <ExampleLabel guide={guide} />
        </section>

        <Shelf id="avoid" title="Put it back" text="Pork, or usually made from it." words={guide.avoid} lang={guide.lang} />
        <Shelf
          id="check"
          title="Check further"
          text="These can be a problem. Ask the staff, or pick something else."
          words={guide.check}
          lang={guide.lang}
        />

        <section className="questions" aria-labelledby="questions">
          <h2 id="questions">Ask the staff</h2>
          <p>Show them your screen. They can point at an answer.</p>
          <ul>
            {guide.ask.map(([phrase, meaning]) => (
              <Question key={phrase} phrase={phrase} meaning={meaning} answers={guide.answers} lang={guide.lang} />
            ))}
          </ul>
        </section>

        <section className="store-guide__next">
          <div>
            <h2>Got the label in front of you?</h2>
            <p>Copy the text from a photo and paste it in. We'll mark what to watch for.</p>
          </div>
          <Link className="button button--primary" to="/numbers">
            <IngredientsIcon />
            Check ingredients
          </Link>
        </section>
      </div>
    </>
  );
};

export default StoreGuidePage;
