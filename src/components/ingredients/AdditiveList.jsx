import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Drawer, useMediaQuery } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SearchIcon from "@mui/icons-material/Search";
import { GROUPS, groupOf, searchAdditives, VERDICTS } from "../../lib/additives";
import PicturePicker from "../explore/PicturePicker";
import { LoadingCards } from "../explore/PlaceCard";
import GroupArt, { groupBackdrop } from "./GroupArt";
import VerdictIcon from "./VerdictIcon";
import "../explore/explore.css";

const PAGE_SIZE = 24;

const nameOf = ({ name, type }) => name || type || "Name not listed";
const jobOf = (additive) => additive.job || GROUPS.find(({ key }) => key === groupOf(additive))?.label;

const AdditiveCard = ({ additive, to }) => (
  <li className="place-card additive-card">
    <h3>
      <Link to={to} state={{ fromList: true }} aria-label={`${additive.code}, ${nameOf(additive)}`}>
        {additive.code}
      </Link>
    </h3>
    <p className="additive-card__name">{nameOf(additive)}</p>
    <p className="additive-card__job">{jobOf(additive)}</p>
    <p className={`place-card__status verdict verdict--${additive.verdict}`}>
      <VerdictIcon status={additive.verdict} />
      {VERDICTS[additive.verdict]}
    </p>
  </li>
);

const AdditiveDetail = ({ additive }) => (
  <article className="additive-detail">
    <h2>{additive.code}</h2>
    <p className="additive-detail__name">{nameOf(additive)}</p>
    <p className={`additive-detail__verdict verdict verdict--${additive.verdict}`}>
      <VerdictIcon status={additive.verdict} />
      {VERDICTS[additive.verdict]}
    </p>
    {additive.note && (
      <section>
        <h3>Why</h3>
        <p>{additive.note}</p>
      </section>
    )}
    <section>
      <h3>What it does</h3>
      <p>{jobOf(additive)}</p>
    </section>
    {additive.source && (
      <section>
        <h3>What it's made from</h3>
        <p>{additive.source}</p>
      </section>
    )}
    <p className="additive-detail__note">Makers can change their sources. If the packet doesn't say, ask them.</p>
  </article>
);

const AdditiveList = ({ additives, loading }) => {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isWide = useMediaQuery("(min-width: 1080px)", { noSsr: true });
  const [shown, setShown] = useState(PAGE_SIZE);
  const [query, setQuery] = useState("");

  const group = GROUPS.some(({ key }) => key === params.get("group")) ? params.get("group") : "";
  const verdict = VERDICTS[params.get("status")] ? params.get("status") : "";
  const open = additives.find(({ code }) => code === params.get("e"));

  const groups = useMemo(
    () =>
      GROUPS.map((item) => ({
        ...item,
        count: additives.filter((additive) => groupOf(additive) === item.key).length,
        backdrop: groupBackdrop(item.key),
        art: <GroupArt group={item.key} />,
      })),
    [additives]
  );
  const matches = useMemo(() => searchAdditives(additives, { query, group }), [additives, query, group]);
  const results = verdict ? matches.filter((additive) => additive.verdict === verdict) : matches;

  const update = (changes) => {
    setShown(PAGE_SIZE);
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const linkTo = (additive) => {
    const next = new URLSearchParams(params);
    next.set("e", additive.code);
    return { search: `?${next}` };
  };
  // Opened from the list: go back, so the Back button doesn't reopen it.
  const close = () => (location.state?.fromList ? navigate(-1) : update({ e: "" }));
  const clear = () => {
    setQuery("");
    update({ group: "", status: "" });
  };

  return (
    <section id="additives" className="wrap additives" aria-labelledby="additives-title">
      <div className="additives__head">
        <h2 id="additives-title">Look up an E-number</h2>
        <div className="search-field">
          <SearchIcon aria-hidden="true" />
          <input
            className="field"
            type="search"
            aria-label="E-number or additive name"
            placeholder="E471, citric acid, colouring"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setShown(PAGE_SIZE);
            }}
          />
        </div>
      </div>

      {loading ? (
        <LoadingCards count={6} label="Loading the additive list" />
      ) : (
        <>
          <PicturePicker title="What is it for?" options={groups} value={group} onChange={(value) => update({ group: value })} />

          <div className="filter-row" role="group" aria-label="Filter by answer">
            {Object.entries(VERDICTS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className="filter-chip"
                aria-pressed={verdict === key}
                onClick={() => update({ status: verdict === key ? "" : key })}
              >
                <VerdictIcon status={key} />
                {`${label} (${matches.filter((additive) => additive.verdict === key).length})`}
              </button>
            ))}
          </div>

          <div className="explore__count">
            <p role="status">{results.length === 1 ? "1 additive" : `${results.length} additives`}</p>
            {(query || group || verdict) && (
              <button type="button" className="text-button" onClick={clear}>
                <CloseIcon aria-hidden="true" />
                Clear search and filters
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <div className="notice">
              <h2>No additive matches that</h2>
              <p>Check the number on the packet, or try part of the name.</p>
              <button type="button" className="button button--primary" onClick={clear}>
                <CloseIcon aria-hidden="true" />
                {`Show all ${additives.length} additives`}
              </button>
            </div>
          ) : (
            <ul className="place-cards additive-cards">
              {results.slice(0, shown).map((additive) => (
                <AdditiveCard key={additive.code} additive={additive} to={linkTo(additive)} />
              ))}
            </ul>
          )}
          {results.length > shown && (
            <div className="explore__more">
              <p>{`${shown} of ${results.length} shown`}</p>
              <button type="button" className="button" onClick={() => setShown((count) => count + PAGE_SIZE)}>
                <ExpandMoreIcon aria-hidden="true" />
                {`Show ${Math.min(PAGE_SIZE, results.length - shown)} more`}
              </button>
            </div>
          )}
        </>
      )}

      <Drawer
        anchor={isWide ? "right" : "bottom"}
        open={Boolean(open)}
        onClose={close}
        PaperProps={{
          className: isWide ? "detail-sheet detail-sheet--side" : "detail-sheet additive-sheet",
          "aria-label": open?.code,
        }}
      >
        <button type="button" className="detail-sheet__close" aria-label="Close" onClick={close}>
          <CloseIcon />
        </button>
        {open && <AdditiveDetail additive={open} />}
      </Drawer>
    </section>
  );
};

export default AdditiveList;
