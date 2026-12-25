import { useEffect } from "react";

const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | Halal World` : "Halal World";
  }, [title]);
};

export default usePageTitle;
