import { useEffect, useRef } from "react";

// For a row that scrolls sideways: brings the chosen item to the middle.
// Put the ref on the row, and aria-current on the chosen item.
const useCentred = (current) => {
  const row = useRef(null);
  useEffect(() => {
    const chosen = row.current?.querySelector("[aria-current]");
    if (!chosen) return;
    const box = row.current.getBoundingClientRect();
    const item = chosen.getBoundingClientRect();
    row.current.scrollLeft += item.left - box.left - (box.width - item.width) / 2;
  }, [current]);
  return row;
};

export default useCentred;
