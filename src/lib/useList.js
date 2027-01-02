import { useEffect, useState } from "react";

// Lists that were loaded stay for the whole visit.
const kept = new Map();
const requests = new Map();

export const loadFile = async (file) => {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`${file} didn't load`);
  return response.json();
};

const request = (name, load) => {
  if (!requests.has(name)) {
    requests.set(
      name,
      load()
        .then((list) => kept.set(name, list))
        .finally(() => requests.delete(name))
    );
  }
  return requests.get(name);
};

// Loads a list once, however many parts of the page ask for it.
export const useList = (name, load, { skip = false } = {}) => {
  const [, setDone] = useState(null);
  const [failed, setFailed] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (skip || kept.has(name)) return undefined;
    let active = true;
    request(name, load).then(
      () => active && setDone(name),
      (error) => active && setFailed({ name, error })
    );
    return () => {
      active = false;
    };
    // `load` is a new function each time, but `name` says which list it loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, skip, attempt]);

  const data = skip ? undefined : kept.get(name);
  const error = !skip && !data && failed?.name === name ? failed.error : undefined;
  const refetch = () => {
    setFailed(null);
    setAttempt((count) => count + 1);
  };
  return { data, error, loading: !skip && !data && !error, refetch };
};
