import React from "react";
import { Link } from "react-router-dom";
import { additivePath, ANSWERS, describeNames, GROUPS, groupOf, NOT_IN_UK, VERDICTS } from "../../lib/additives";
import VerdictIcon from "./VerdictIcon";

const nameOf = ({ name, type }) => name || type || "Name not listed";
const jobOf = (additive) => additive.job || GROUPS.find(({ key }) => key === groupOf(additive))?.label;

export const AdditiveCard = ({ additive, onClick }) => (
  <li className="place-card additive-card">
    <h3>
      <Link to={additivePath(additive)} onClick={onClick} aria-label={`${additive.code}, ${nameOf(additive)}`}>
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

// Beside the list it's titled with the number, on its own page with the question.
export const AdditiveDetail = ({ additive, isPage }) => {
  const Heading = isPage ? "h1" : "h2";
  const Subheading = isPage ? "h2" : "h3";
  return (
    <article className="additive-detail">
      <Heading>{isPage ? `Is ${additive.code} halal?` : additive.code}</Heading>
      <p className="additive-detail__name">{nameOf(additive)}</p>
      <p className={`additive-detail__verdict verdict verdict--${additive.verdict}`}>
        <VerdictIcon status={additive.verdict} />
        {isPage ? ANSWERS[additive.verdict] : VERDICTS[additive.verdict]}
      </p>
      {additive.note && (
        <section>
          <Subheading>Why</Subheading>
          <p>{additive.note}</p>
        </section>
      )}
      <section>
        <Subheading>What it does</Subheading>
        <p>{jobOf(additive)}</p>
      </section>
      <section>
        <Subheading>Other names on labels</Subheading>
        <p>{describeNames(additive)}</p>
      </section>
      {additive.source && (
        <section>
          <Subheading>What it's made from</Subheading>
          <p>{additive.source}</p>
        </section>
      )}
      {additive.notApprovedInUk && (
        <section>
          <Subheading>Where it's used</Subheading>
          <p>{NOT_IN_UK}</p>
        </section>
      )}
      <p className="additive-detail__note">
        Makers can change their sources. If the packet doesn't say, ask them.
        {isPage && " Halal certifiers can also differ, so follow the one you trust."}
      </p>
    </article>
  );
};
