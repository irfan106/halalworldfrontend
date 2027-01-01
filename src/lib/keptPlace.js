import { useMemo } from "react";
import { useRecentPlaces } from "./recentPlaces";
import { useSavedPlaces } from "./savedPlaces";
import { usePlan } from "./tripPlan";
import { useWithExtras } from "./usePlaces";

// What this device knows about a place, for when its page can't load.
export const useKeptPlace = (id) => {
  const saved = useSavedPlaces();
  const recent = useRecentPlaces();
  const { places } = usePlan();
  const kept = saved.find((place) => place.id === id) || places[id] || recent.find((place) => place.id === id);
  return useWithExtras(useMemo(() => (kept ? [kept] : []), [kept]))[0];
};
