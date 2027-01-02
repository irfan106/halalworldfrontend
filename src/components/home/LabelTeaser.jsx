import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import RefreshIcon from "@mui/icons-material/Refresh";
import { EXAMPLE_LABELS } from "../../data/exampleLabels";
import { listFindings, scanLabel, summarise } from "../../lib/additives";
import { useAdditives } from "../../lib/useAdditives";
import { useIsNear } from "../../lib/useIsNear";
import "../ingredients/packet.css";
import { IngredientsIcon, StoreIcon } from "../icons";
import { t } from "../../lib/i18n";

const ROWS = 4;

const LabelTeaser = () => {
  const [section, isNear] = useIsNear();
  const [text, setText] = useState(EXAMPLE_LABELS[0][1]);
  const { index, loading, error, refetch } = useAdditives({ skip: !isNear });
  const result = useMemo(() => (loading || error ? null : scanLabel(text, index)), [text, index, loading, error]);
  const findings = result ? listFindings(result) : [];
  const [tone, headline] = result ? summarise(findings, result) : ["empty", error ? t("The checker didn't load") : t("Reading the label…")];

  return (
    <section ref={section} className="label-teaser" aria-labelledby="label-title">
      <div className="wrap label-teaser__grid">
        <div>
          <h2 id="label-title">{t("Check the snack in your hand")}</h2>
          <p className="label-teaser__lead">
            {t("Type or paste the ingredients. The packet changes colour when there's something to watch for, in eight languages. The full checker can also scan a barcode or a photo.")}
          </p>
          <div className="pills" role="group" aria-label={t("Try an example")}>
            {EXAMPLE_LABELS.map(([name, ingredients]) => (
              <button key={name} type="button" aria-pressed={text === ingredients} onClick={() => setText(ingredients)}>
                {t(name)}
              </button>
            ))}
          </div>
          <label htmlFor="teaser-label">{t("Ingredients")}</label>
          <textarea
            id="teaser-label"
            className="field"
            dir="auto"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t("For example: sugar, gelatin, E471, 豚肉, 젤라틴")}
          />
          <div className="label-teaser__actions">
            <Link className="button button--primary" to="/numbers" state={{ label: text }}>
              <IngredientsIcon />
              {t("Open full checker")}
            </Link>
            <Link className="icon-link" to="/trip/convenience-stores">
              <StoreIcon />
              {t("Convenience store guide")}
            </Link>
          </div>
        </div>

        <div className={`packet packet--${tone}`}>
          <div className="packet__bag">
            <h3 aria-live="polite">{headline}</h3>
            <div className="packet__label">
              {error ? (
                <>
                  <p>{t("Check your internet connection, then try again.")}</p>
                  <button type="button" className="button" onClick={() => refetch()}>
                    <RefreshIcon aria-hidden="true" />
                    {t("Try again")}
                  </button>
                </>
              ) : (
                <>
                  <p className="packet__text">
                    <strong>{t("Ingredients:")}</strong>{" "}
                    <bdi>
                    {result
                      ? result.segments.map((segment, position) =>
                          segment.status ? (
                            <mark key={position} className={`mark mark--${segment.status}`}>{segment.text}</mark>
                          ) : (
                            <React.Fragment key={position}>{segment.text}</React.Fragment>
                          )
                        )
                      : text}
                    </bdi>
                  </p>
                  <ul>
                    {findings.slice(0, ROWS).map(({ code, name, status, verdict }) => (
                      <li key={code}>
                        <strong>{code}</strong>
                        <span>{name}</span>
                        <em className={`mark mark--${status}`}>{t(verdict)}</em>
                      </li>
                    ))}
                  </ul>
                  {findings.length > ROWS && <p className="packet__more">{t("And {value} more in the full checker", { value: findings.length - ROWS })}</p>}
                </>
              )}
            </div>
            <p className="packet__note">{t("Can't confirm a whole product is halal. Look for a certification mark too.")}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LabelTeaser;
