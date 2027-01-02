import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LANGUAGE } from "../../lib/i18n";
import "./side-panel.css";

// As long as the sheet takes to slide away in side-panel.css.
const LEAVE = 200;

// The page behind stays where it is. The space of its scrollbar is kept, so
// nothing moves. A panel can open from inside another, so this counts them.
let openPanels = 0;
const holdPage = () => {
  const { style } = document.body;
  if (openPanels === 0) {
    style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`;
    style.overflow = "hidden";
  }
  openPanels += 1;
  return () => {
    openPanels -= 1;
    if (openPanels > 0) return;
    style.paddingRight = "";
    style.overflow = "";
  };
};

// A sheet that slides in from the end of the line, or from below. The browser's
// own dialog keeps the keyboard inside and hands focus back afterwards.
const SidePanel = ({ from = "end", open, onClose, className = "", label, labelledBy, children }) => {
  const dialog = useRef(null);
  const [isHere, setIsHere] = useState(open);
  if (open && !isHere) setIsHere(true);
  // What it showed stays until it is gone.
  const shown = useRef(null);
  if (open) shown.current = { children, label };

  useLayoutEffect(() => {
    if (!open || !isHere) return undefined;
    const element = dialog.current;
    if (element.showModal) element.showModal();
    else element.setAttribute("open", "");
    element.focus({ preventScroll: true });
    const letGo = holdPage();
    return () => {
      letGo();
      if (element.close) element.close();
      else element.removeAttribute("open");
    };
  }, [open, isHere]);

  useEffect(() => {
    if (open || !isHere) return undefined;
    const timer = setTimeout(() => setIsHere(false), LEAVE);
    return () => clearTimeout(timer);
  }, [open, isHere]);

  if (!isHere) return null;
  const side = from === "below" ? "below" : (from === "end") === LANGUAGE.isRightToLeft ? "left" : "right";
  return createPortal(
    <dialog
      ref={dialog}
      tabIndex={-1}
      className={open ? `side-panel side-panel--${side}` : `side-panel side-panel--${side} is-leaving`}
      aria-modal="true"
      aria-label={shown.current?.label}
      aria-labelledby={labelledBy}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => open && event.target === event.currentTarget && onClose()}
    >
      <div className={`side-panel__sheet ${className}`}>{shown.current?.children}</div>
    </dialog>,
    document.body
  );
};

export default SidePanel;
