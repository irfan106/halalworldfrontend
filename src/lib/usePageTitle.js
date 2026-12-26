import { useEffect } from "react";
import { fullTitle } from "./pageMeta";

// Pass null while the title isn't known yet, to keep the one that's there.
const usePageTitle = (title) => {
  useEffect(() => {
    if (title !== null) document.title = fullTitle(title);
  }, [title]);
};

export default usePageTitle;
