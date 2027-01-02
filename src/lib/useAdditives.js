import { useMemo } from "react";
import { buildAdditiveIndex } from "./additiveIndex";
import { E_NUMBERS_FILE } from "./placeLists";
import { loadFile, useList } from "./useList";

const loadAdditives = async () =>
  process.env.NODE_ENV === "development" ? (await import("./liveLists")).loadAdditives() : loadFile(E_NUMBERS_FILE);

const NONE = [];

export const useAdditives = ({ skip = false } = {}) => {
  const { data: additives = NONE, loading, error, refetch } = useList("e-numbers", loadAdditives, { skip });
  const index = useMemo(() => buildAdditiveIndex(additives), [additives]);
  // A skipped list counts as loading: without it every number would look unknown.
  return { additives, index, loading: loading || skip, error, refetch };
};
