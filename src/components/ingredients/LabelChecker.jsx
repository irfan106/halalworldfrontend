import React, { useMemo, useRef, useState } from "react";
import ClearIcon from "@mui/icons-material/Close";
import PasteIcon from "@mui/icons-material/ContentPaste";
import { EXAMPLE_LABELS } from "../../data/exampleLabels";
import { listFindings, scanLabel, summarise, VERDICTS } from "../../lib/additives";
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
const LabelChecker = ({ text, onChange, index, loading }) => {
  const box = useRef(null);
  const [source, setSource] = useState(null);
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
    setSource(null);
    onChange(value);
  };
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

        <LabelSource source={source} onSource={setSource} onText={onChange} />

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
                onChange={(event) => onChange(event.target.value)}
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
                    <span>We read English, Japanese, Korean and French. Translate the rest to be sure.</span>
                  </li>
                )}
                {findings.map(({ code, name, note, status, verdict }) => (
                  <li key={code}>
                    <strong>{code}</strong>
                    <em className={`mark mark--${status}`}>{verdict}</em>
                    {name && <span>{name}</span>}
                    {note && <small>{note}</small>}
                  </li>
                ))}
              </ul>
            ) : result ? (
              <p className="wrapper__nothing">
                {result.isOtherLanguage
                  ? "We read English, Japanese, Korean and French, and this looks like another language. Translate it first, then paste it here."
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
