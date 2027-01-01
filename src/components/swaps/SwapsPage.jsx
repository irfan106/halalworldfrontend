import React from "react";
import { Link } from "react-router-dom";
import { SWAP_GROUPS, SWAPS } from "../../data/swaps";
import { PAGES } from "../../lib/pageMeta";
import usePageTitle from "../../lib/usePageTitle";
import { IngredientsIcon, ShopIcon } from "../icons";
import KitchenScene from "./KitchenScene";
import "../explore/explore.css";
import "./swaps.css";

const Swap = ({ swap: { id, name, why, uses, watch, sources } }) => (
  <li id={id} className="swap">
    <div className="swap__from">
      <h3>{name}</h3>
      <p>{why}</p>
    </div>
    <div className="swap__to">
      <h4>Use</h4>
      <dl>
        {uses.map(([use, how]) => (
          <div key={use}>
            <dt>{use}</dt>
            <dd>{how}</dd>
          </div>
        ))}
      </dl>
      <p className="swap__watch">
        <strong>Watch for:</strong> {watch}
      </p>
      <p className="swap__sources">
        From{" "}
        {sources.map(([source, href], position) => (
          <React.Fragment key={href}>
            {position > 0 && (position === sources.length - 1 ? " and " : ", ")}
            <a href={href} target="_blank" rel="noopener noreferrer">{source}</a>
          </React.Fragment>
        ))}
      </p>
    </div>
  </li>
);

const SwapsPage = () => {
  usePageTitle(PAGES["/swaps"].title);
  return (
    <>
      <header className="explore-head explore-head--page">
        <div className="wrap">
          <div className="explore-head__top">
            <h1>What can I use instead?</h1>
            <p>Halal swaps for cooking at home, with amounts where a source gives one.</p>
            <nav className="pills" aria-label="Kinds of swaps">
              {SWAP_GROUPS.map(({ key, title }) => (
                <a key={key} href={`#${key}`}>{title}</a>
              ))}
            </nav>
          </div>
          <KitchenScene />
        </div>
      </header>
      <div className="wrap swaps">
        {SWAP_GROUPS.map(({ key, title }) => (
          <section key={key} id={key} aria-labelledby={`${key}-title`}>
            <h2 id={`${key}-title`}>{title}</h2>
            <ul>
              {SWAPS.filter(({ group }) => group === key).map((swap) => (
                <Swap key={swap.id} swap={swap} />
              ))}
            </ul>
          </section>
        ))}
        <section className="swaps__end" aria-labelledby="swaps-end">
          <div>
            <h2 id="swaps-end">Check what you buy</h2>
            <p>A swap is only halal when its own ingredients are. Scan or paste the label, or start at a halal shop.</p>
          </div>
          <div>
            <Link className="button button--primary" to="/numbers">
              <IngredientsIcon />
              Check a label
            </Link>
            <Link className="button" to="/shops">
              <ShopIcon />
              Halal shops
            </Link>
          </div>
        </section>
      </div>
    </>
  );
};

export default SwapsPage;
