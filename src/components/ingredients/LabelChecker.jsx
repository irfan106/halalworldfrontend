import React, { useMemo, useRef } from "react";
import ClearIcon from "../../icons/Close";
import { Link } from "react-router-dom";
import PasteIcon from "../../icons/ContentPaste";
import { EXAMPLE_LABELS } from "../../data/exampleLabels";
import { listFindings, scanLabel, summarise } from "../../lib/labelScan";
import { VERDICTS } from "../../lib/additives";
import { addCheck, changeCheck, isCorrection, makeCheck } from "../../lib/checks";
import { LANGUAGES_READ } from "../../lib/labelWords";
import { findSwap } from "../../data/swaps";
import KeepProduct from "./KeepProduct";
import LabelSource from "./LabelSource";
import VerdictIcon from "./VerdictIcon";
import "./packet.css";

const MEANINGS = {
  halal: "Listed as halal. The note gives any doubts.",
  depends: "Fine from plants, not from pork or alcohol. Ask the maker.",
  doubtful: "Can come from an animal or alcohol. Ask the maker or skip it.",
  differ: "Some scholars allow it, others don't. Follow the ones you trust.",
  haram: "Don't eat it.",
  unrated: "Not on those lists. Ask the maker or a certifier.",
};

const countWords = (findings) => {
  const count = (wanted) => findings.filter(({ status }) => wanted(status)).length;
  return [
    [count((status) => status === "haram"), "haram"],
    [count((status) => status !== "haram" && status !== "halal"), "to check"],
    [count((status) => status === "halal"), "halal"],
  ]
    .filter(([number]) => number > 0)
    .map(([number, word]) => `${number} ${word}`)
    .join(", ");
};

// One big wrapper: the label on the left, what we found on the right. The
// whole wrapper takes the colour of the answer.
const LabelChecker = ({ text, onChange, source, onSource, index, loading }) => {
  const box = useRef(null);
  const hasText = text.trim().length > 0;
  const result = useMemo(
    () => (hasText && !loading ? scanLabel(text, index) : null),
    [text, hasText, loading, index]
  );
  const findings = result ? listFindings(result) : [];
  const [tone, headline] = result
    ? summarise(findings, result)
    : ["empty", hasText ? "Reading the label…" : "What's on the label?"];

  // New text that isn't from the scanned product or photo.
  const replace = (value) => {
    onSource(null);
    onChange(value);
  };
  // Typing corrects the label that is open, and its kept copy with it. Another
  // label in its place starts afresh.
  const edit = (value) => {
    onChange(value);
    if (!source?.check?.ingredients) return;
    if (isCorrection(text, value)) changeCheck(source.check.id, { ingredients: value });
    else onSource(null);
  };
  // Gives the label on screen a name, and keeps it with the checked products.
  const keep = (name) => {
    const check = { ...(source?.check || makeCheck("typed", {})), ingredients: text };
    const named = { ...check, name: name || check.name };
    addCheck(named);
    onSource({ kind: named.kind, ...source, check: named });
    return named;
  };
  const isExample = EXAMPLE_LABELS.some(([, ingredients]) => ingredients === text);
  const change = (value) => {
    replace(value);
    box.current?.focus();
  };
  // Browsers ask first, and the visitor may say no: then they paste by hand.
  const paste = () =>
    navigator.clipboard
      .readText()
      .then((copied) => change(copied || text))
      .catch(() => box.current?.focus());

  return (
    <section id="label" className={`wrapper packet--${tone}`} aria-label="Check a label">
      <div className="wrapper__inside">
        <div className="wrapper__top">
          <h2 aria-live="polite">{headline}</h2>
          {findings.length > 0 && <p>{countWords(findings)}</p>}
        </div>

        <LabelSource source={source} onSource={onSource} onText={onChange} />

        <div className="wrapper__panels">
          <div className="wrapper__panel">
            <div className="wrapper__panel-top">
              <label htmlFor="label-text">Ingredients</label>
              {hasText ? (
                <button type="button" className="text-button" onClick={() => change("")}>
                  <ClearIcon aria-hidden="true" />
                  Clear
                </button>
              ) : (
                navigator.clipboard?.readText && (
                  <button type="button" className="text-button" onClick={paste}>
                    <PasteIcon aria-hidden="true" />
                    Paste
                  </button>
                )
              )}
            </div>
            {/* The marks sit behind the text you type, line for line. */}
            <div className="label-input">
              <p aria-hidden="true">
                {(result?.segments || [{ text }]).map((segment, position) =>
                  segment.status ? (
                    <mark key={position} className={`mark--${segment.status}`}>{segment.text}</mark>
                  ) : (
                    <React.Fragment key={position}>{segment.text}</React.Fragment>
                  )
                )}{" "}
              </p>
              <textarea
                ref={box}
                id="label-text"
                spellCheck="false"
                value={text}
                onChange={(event) => edit(event.target.value)}
                placeholder="For example: sugar, gelatin, E471, 豚肉, 젤라틴"
              />
            </div>
          </div>

          <div className="wrapper__panel">
            {findings.length > 0 ? (
              <ul className="findings">
                {result.isOtherLanguage && (
                  <li>
                    <strong>Another language</strong>
                    <em className="mark mark--warning">Not all read</em>
                    <span>We read {LANGUAGES_READ}. Translate the rest to be sure.</span>
                  </li>
                )}
                {findings.map(({ code, name, note, status, verdict }) => {
                  const swap = status !== "halal" && findSwap(code, name);
                  return (
                    <li key={code}>
                      <strong>{code}</strong>
                      <em className={`mark mark--${status}`}>{verdict}</em>
                      {name && <span>{name}</span>}
                      {note && <small>{note}</small>}
                      {swap && <Link to={`/swaps#${swap.id}`}>What to cook with instead</Link>}
                    </li>
                  );
                })}
              </ul>
            ) : result ? (
              <p className="wrapper__nothing">
                {result.isOtherLanguage
                  ? `We read ${LANGUAGES_READ}, and this looks like another language. Translate it first, then paste it here.`
                  : "Nothing on this label matches our list. That doesn't mean the product is halal."}
              </p>
            ) : (
              <>
                <h3>What the answers mean</h3>
                <dl className="meanings">
                  {Object.entries(VERDICTS).map(([key, label]) => (
                    <div key={key}>
                      <dt className={`verdict verdict--${key}`}>
                        <VerdictIcon status={key} />
                        {label}
                      </dt>
                      <dd>{MEANINGS[key]}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </div>
        </div>

        {result && !isExample && (
          <KeepProduct key={source?.check?.id} check={source?.check} answer={[tone, headline]} onKeep={keep} />
        )}

        <div className="wrapper__bottom">
          <div className="pills" role="group" aria-label="Try an example">
            {EXAMPLE_LABELS.map(([name, ingredients]) => (
              <button key={name} type="button" aria-pressed={text === ingredients} onClick={() => replace(ingredients)}>
                {name}
              </button>
            ))}
          </div>
          <p>This can't confirm a whole product is halal. Look for a certification mark too.</p>
        </div>
      </div>
    </section>
  );
};

export default LabelChecker;
