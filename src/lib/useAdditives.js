import { useMemo } from "react";
import { gql, useQuery } from "@apollo/client";
import { buildAdditiveIndex, mergeAdditives, toAdditive } from "./additives";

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

export const useAdditives = ({ skip = false } = {}) => {
  const { loading, error, data, refetch } = useQuery(GET_ENUMBERS, { notifyOnNetworkStatusChange: true, skip });
  const additives = useMemo(
    () =>
      mergeAdditives((data?.enumbers || []).map(toAdditive)).sort(
        (a, b) => parseInt(a.number, 10) - parseInt(b.number, 10) || a.number.localeCompare(b.number)
      ),
    [data]
  );
  const index = useMemo(() => buildAdditiveIndex(additives), [additives]);
  return { additives, index, loading: loading || (!data && !error), error, refetch };
};
