import React, { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { gql, useQuery } from "@apollo/client";
import { buildAdditiveIndex, toAdditive } from "../../lib/additives";
import usePageTitle from "../../lib/usePageTitle";
import LabelChecker from "./LabelChecker";
import AdditiveList from "./AdditiveList";
import "./ingredients.css";

const GET_ENUMBERS = gql`
  query GetENumbers {
    enumbers {
      _id
      Number
      Name
      HalalStatusFirst
      HalalStatusSecond
      Tag
      Type
    }
  }
`;

const IngredientsPage = () => {
  usePageTitle("Ingredient checker");
  const location = useLocation();
  const [text, setText] = useState(location.state?.label || "");
  const { loading, error, data, refetch } = useQuery(GET_ENUMBERS, {
    notifyOnNetworkStatusChange: true,
  });

  const additives = useMemo(
    () =>
      (data?.enumbers || [])
        .map(toAdditive)
        .sort((a, b) => parseInt(a.number, 10) - parseInt(b.number, 10) || a.number.localeCompare(b.number)),
    [data]
  );
  const index = useMemo(() => buildAdditiveIndex(additives), [additives]);

  return (
    <div className="wrap ingredients">
      <header className="page-head">
        <h1>Ingredient checker</h1>
        <p>
          Paste the ingredients from a packet to see which additives are halal, doubtful or haram.
          On a phone, copy the text straight from a photo of the label.
        </p>
      </header>

      {error ? (
        <div className="notice">
          <h2>The additive list didn't load</h2>
          <p>Check your internet connection, then try again.</p>
          <button type="button" className="button button--primary" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      ) : (
        <>
          <LabelChecker text={text} onChange={setText} index={index} loading={loading} />
          <AdditiveList additives={additives} loading={loading} />
        </>
      )}
    </div>
  );
};

export default IngredientsPage;
