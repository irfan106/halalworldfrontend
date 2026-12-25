import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import usePageTitle from "../../lib/usePageTitle";
import "../explore/explore.css";
import "./trip.css";

const GUIDES = {
  jp: {
    name: "Japan",
    lang: "ja",
    where: "Ingredients are listed under 原材料名. Allergens such as pork and gelatin often sit at the end, in brackets.",
    avoid: [
      ["豚肉", "Pork"], ["ポーク", "Pork"], ["豚脂 / ラード", "Lard"], ["ベーコン", "Bacon"], ["ハム", "Ham"],
    ],
    check: [
      ["ゼラチン", "Gelatin, often from pork"], ["酒 / 酒精", "Alcohol"], ["みりん", "Sweet rice wine"],
      ["乳化剤", "Emulsifier, source not given"], ["ショートニング", "Shortening, source not given"],
      ["ポークエキス / 肉エキス", "Pork or meat extract"],
    ],
    ask: [["豚肉は入っていますか？", "Does this contain pork?"], ["アルコールは入っていますか？", "Does this contain alcohol?"]],
  },
  sk: {
    name: "South Korea",
    lang: "ko",
    where: "Ingredients are listed under 원재료명. Look for the line that ends in 함유, which lists what it contains, pork included.",
    avoid: [["돼지고기", "Pork"], ["돈지 / 라드", "Lard"], ["베이컨", "Bacon"], ["햄", "Ham"], ["돼지고기 함유", "Contains pork"]],
    check: [
      ["젤라틴", "Gelatin, often from pork"], ["주정", "Food alcohol"], ["미림 / 맛술", "Cooking wine"],
      ["유화제", "Emulsifier, source not given"], ["쇼트닝", "Shortening, source not given"], ["소고기 / 닭고기", "Beef or chicken, rarely halal slaughtered"],
    ],
    ask: [["돼지고기가 들어 있나요?", "Does this contain pork?"], ["알코올이 들어 있나요?", "Does this contain alcohol?"]],
  },
};

const Words = ({ words, lang, status }) => (
  <dl className="words">
    {words.map(([word, meaning]) => (
      <div key={word}>
        <dt><span className={`mark mark--${status}`} lang={lang}>{word}</span></dt>
        <dd>{meaning}</dd>
      </div>
    ))}
  </dl>
);

const StoreGuidePage = () => {
  usePageTitle("Convenience store guide");
  const [params, setParams] = useSearchParams();
  const code = GUIDES[params.get("country")] ? params.get("country") : "jp";
  const guide = GUIDES[code];

  return (
    <div className="wrap store-guide">
      <div className="explore__head page-head">
        <h1>Convenience store guide</h1>
        <div className="country-tabs" role="group" aria-label="Country">
          {Object.entries(GUIDES).map(([key, { name }]) => (
            <button key={key} type="button" aria-pressed={key === code} onClick={() => setParams({ country: key }, { replace: true })}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <p className="store-guide__lead">
        Few snacks in {guide.name} carry a halal mark, so the label is your best guide. {guide.where}
      </p>

      <div className="store-guide__grid">
        <section>
          <h2>Put it back</h2>
          <Words words={guide.avoid} lang={guide.lang} status="haram" />
        </section>
        <section>
          <h2>Check further</h2>
          <Words words={guide.check} lang={guide.lang} status="warning" />
        </section>
      </div>

      <section className="store-guide__ask">
        <h2>Ask the staff</h2>
        <p>Show them your screen.</p>
        <ul>
          {guide.ask.map(([phrase, meaning]) => (
            <li key={phrase}>
              <strong lang={guide.lang}>{phrase}</strong>
              <span>{meaning}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="store-guide__next">
        <h2>Got the label in front of you?</h2>
        <p>Copy the text from a photo and paste it in. We'll mark what to watch for.</p>
        <Link className="button button--primary" to="/numbers">Check ingredients</Link>
      </section>
    </div>
  );
};

export default StoreGuidePage;
