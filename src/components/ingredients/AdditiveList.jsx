import React, { useMemo, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { VERDICTS } from "../../lib/additives";

const PAGE_SIZE = 40;

const AdditiveList = ({ additives, loading }) => {
  const [query, setQuery] = useState("");
  const [verdict, setVerdict] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);

  const matches = useMemo(() => {
    const text = query.trim().toLowerCase().replace(/^e[\s-]?(?=\d)/, "");
    const isNumber = /^\d/.test(text);
    return additives.filter(
      (additive) =>
        (!text ||
          (isNumber
            ? additive.number.toLowerCase().startsWith(text)
            : `${additive.name} ${additive.type}`.toLowerCase().includes(text)))
    );
  }, [additives, query]);

  const counts = useMemo(() => {
    const result = {};
    matches.forEach((additive) => {
      result[additive.verdict] = (result[additive.verdict] || 0) + 1;
    });
    return result;
  }, [matches]);

  const results = verdict ? matches.filter((additive) => additive.verdict === verdict) : matches;

  return (
    <section className="additives" aria-labelledby="additives-title">
      <h2 id="additives-title">Look up an E-number</h2>
      <div className="additives__controls">
        <div className="search-field">
          <SearchIcon aria-hidden="true" />
          <input
            className="field"
            type="search"
            aria-label="E-number or additive name"
            placeholder="E471, citric acid, preservative"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setShown(PAGE_SIZE);
            }}
          />
        </div>
        <div className="additives__filters" role="group" aria-label="Filter by status">
          {[["", "All", matches.length], ...Object.entries(VERDICTS).map(([key, label]) => [key, label, counts[key] || 0])].map(
            ([key, label, count]) => (
              <button
                key={label}
                type="button"
                className="filter-chip"
                aria-pressed={verdict === key}
                onClick={() => {
                  setVerdict(key);
                  setShown(PAGE_SIZE);
                }}
              >
                {loading ? label : `${label} (${count})`}
              </button>
            )
          )}
        </div>
      </div>

      {loading ? (
        <p role="status">Loading the additive list…</p>
      ) : results.length === 0 ? (
        <p className="additives__empty">
          No additive matches that. Check the number on the packet, or try part of the name.
        </p>
      ) : (
        <ul className="additives__list">
          {results.slice(0, shown).map((additive) => {
            const hasMore = Boolean(additive.note || additive.source);
            const summary = (
              <>
                <span className="additive__code">{additive.code}</span>
                <span className="additive__name">
                  {additive.name || "Name not listed"}
                  {additive.type && <small>{additive.type}</small>}
                </span>
                <span className={`mark mark--${additive.verdict}`}>{VERDICTS[additive.verdict]}</span>
              </>
            );
            return (
              <li key={additive.id}>
                {hasMore ? (
                  <details>
                    <summary className="additive">
                      {summary}
                      <ExpandMoreIcon className="additive__arrow" aria-hidden="true" />
                    </summary>
                    <div className="additive__more">
                      {additive.note && <p>{additive.note}</p>}
                      {additive.source && <p>{additive.source}</p>}
                    </div>
                  </details>
                ) : (
                  <div className="additive">{summary}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {results.length > shown && (
        <button type="button" className="button additives__more" onClick={() => setShown((count) => count + PAGE_SIZE)}>
          {`Show ${Math.min(PAGE_SIZE, results.length - shown)} more`}
        </button>
      )}
    </section>
  );
};

export default AdditiveList;
