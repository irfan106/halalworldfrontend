import { useEffect, useRef, useState } from "react";

// True once someone scrolls towards the element, so large lists can wait.
export const useIsNear = () => {
  const target = useRef(null);
  const [isNear, setIsNear] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) {
      setIsNear(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setIsNear(true),
      { rootMargin: "300px" }
    );
    observer.observe(target.current);
    return () => observer.disconnect();
  }, []);
  return [target, isNear];
};
