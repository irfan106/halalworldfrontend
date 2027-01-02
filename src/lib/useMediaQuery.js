import { useCallback, useSyncExternalStore } from "react";

export const useMediaQuery = (query) => {
  const subscribe = useCallback(
    (listener) => {
      const list = window.matchMedia(query);
      // Safari before 14 only has addListener.
      if (!list.addEventListener) {
        list.addListener(listener);
        return () => list.removeListener(listener);
      }
      list.addEventListener("change", listener);
      return () => list.removeEventListener("change", listener);
    },
    [query]
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
};
