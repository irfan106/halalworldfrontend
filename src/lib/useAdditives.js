import { useMemo } from "react";
import { gql, useQuery } from "@apollo/client";
import { listAdditives } from "./additiveList";
import { buildAdditiveIndex } from "./additives";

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
    () => (data?.enumbers ? listAdditives(data.enumbers) : []),
    [data]
  );
  const index = useMemo(() => buildAdditiveIndex(additives), [additives]);
  return { additives, index, loading: loading || (!data && !error), error, refetch };
};
