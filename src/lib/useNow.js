import { useEffect, useState } from "react";

// The current time, refreshed often enough for a clock without seconds.
const useNow = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 20 * 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
};

export default useNow;
