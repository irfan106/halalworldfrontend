import React, { useMemo } from "react";
import { scanLabel, VERDICTS } from "../../lib/additives";

const EXAMPLE =
  "小麦粉、砂糖、ショートニング、豚脂、乳化剤、ゼラチン、香料. Wheat flour, sugar, emulsifier (E471), acid (E330), colour (E120, E160a), lecithin, salt.";

const LabelChecker = ({ text, onChange, index, loading }) => {
  const hasText = text.trim().length > 0;
  const result = useMemo(
    () => (hasText && !loading ? scanLabel(text, index) : null),
    [text, hasText, loading, index]
  );
  const total = result
    ? result.additives.length + result.warnings.length + result.unknownCodes.length
    : 0;

  return (
    <section className="checker" aria-label="Check a label">
      <div className="checker__input">
        <label htmlFor="label-text">Ingredients on the label</label>
        <textarea
          id="label-text"
          className="field"
          value={text}
          onChange={(event) => onChange(event.target.value)}
          placeholder="For example: sugar, gelatin, E471, 豚肉, 젤라틴"
        />
        <div className="checker__actions">
          {hasText ? (
            <button type="button" className="text-button" onClick={() => onChange("")}>
              Clear
            </button>
          ) : (
            <button type="button" className="text-button" onClick={() => onChange(EXAMPLE)}>
              Try an example
            </button>
          )}
        </div>
        <p className="checker__limits">
          This reads E-numbers, common additive names, and words for pork, lard, gelatin and alcohol in
          English, Japanese and Korean. It can't confirm that a whole product is halal, so look for a
          certification mark too.
        </p>
      </div>

      <div className="checker__result" aria-live="polite">
        {!hasText && <p className="checker__empty">Your label will appear here with anything to watch for highlighted.</p>}
        {hasText && loading && <p className="checker__empty">Loading the additive list…</p>}
        {result && (
          <>
            <p className="checker__label">
              {result.segments.map((segment, position) =>
                segment.status ? (
                  <mark key={position} className={`mark mark--${segment.status}`}>
                    {segment.text}
                  </mark>
                ) : (
                  <React.Fragment key={position}>{segment.text}</React.Fragment>
                )
              )}
            </p>
            {total === 0 && (
              <p className="checker__empty">
                We didn't recognise any additives or warning words here. That doesn't mean the product
                is halal, only that nothing matched our list.
              </p>
            )}
            <ul className="checker__findings">
              {result.warnings.map(({ word, meaning, status }) => (
                <li key={word}>
                  <span className={`mark mark--${status}`}>{word}</span>
                  <p>
                    <strong>{meaning}</strong>
                  </p>
                </li>
              ))}
              {result.additives.map((additive) => (
                <li key={additive.id}>
                  <span className={`mark mark--${additive.verdict}`}>{additive.code}</span>
                  <p>
                    <strong>{VERDICTS[additive.verdict]}</strong>
                    {additive.name && `, ${additive.name}`}
                    {additive.note && <span className="checker__note">{additive.note}</span>}
                  </p>
                </li>
              ))}
              {result.unknownCodes.map((code) => (
                <li key={code}>
                  <span className="mark mark--unknown">{code}</span>
                  <p>
                    <strong>Not in our list</strong>
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
};

export default LabelChecker;
