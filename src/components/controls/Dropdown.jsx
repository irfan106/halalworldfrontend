import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import CheckIcon from "@mui/icons-material/Check";
import ChevronIcon from "@mui/icons-material/KeyboardArrowDown";
import "./dropdown.css";
import { t } from "../../lib/i18n";

const TYPING_PAUSE = 600;
const HEADER_HEIGHT = 72;
const MAX_HEIGHT = 360;
const GAP = 16;

// Options that share a group are listed together under its name.
const toGroups = (options) => {
  const groups = [];
  options.forEach((option, index) => {
    const last = groups[groups.length - 1];
    const item = { ...option, index };
    if (last && last.name === option.group) last.items.push(item);
    else groups.push({ name: option.group, items: [item] });
  });
  return groups;
};

/**
 * A select box in the site's own style. It works like a native one: arrow keys,
 * Home and End, typing the first letters, Enter to choose and Escape to leave.
 * Focus stays on the button, which points at the highlighted option.
 *
 * options: [{ value, label, note, group }]
 */
const Dropdown = ({ label, hideLabel, options, value, onChange, placeholder = t("Choose one"), required }) => {
  const id = useId();
  const root = useRef(null);
  const button = useRef(null);
  const list = useRef(null);
  const typed = useRef({ text: "", at: 0 });
  const [isOpen, setIsOpen] = useState(false);
  const [fit, setFit] = useState({ up: false, left: 0, height: MAX_HEIGHT });
  const [active, setActive] = useState(0);

  const selected = options.findIndex((option) => option.value === value);
  const optionId = (index) => `${id}-option-${index}`;

  const open = () => {
    setActive(Math.max(0, selected));
    setIsOpen(true);
  };
  const choose = (index) => {
    setIsOpen(false);
    if (options[index] && index !== selected) onChange(options[index].value);
  };

  useLayoutEffect(() => {
    if (!isOpen) return;
    // Opens towards the side with more room, without covering the site header.
    const box = button.current.getBoundingClientRect();
    const below = window.innerHeight - box.bottom - GAP;
    const above = box.top - HEADER_HEIGHT - GAP;
    const wanted = Math.min(MAX_HEIGHT, list.current.scrollHeight + 2);
    const up = below < wanted && above > below;
    // A list wider than its button slides sideways to stay on the screen.
    const spare = document.documentElement.clientWidth - GAP - box.left - list.current.offsetWidth;
    const left = Math.max(GAP - box.left, Math.min(0, spare));
    setFit({ up, left, height: Math.max(140, Math.min(MAX_HEIGHT, up ? above : below)) });
  }, [isOpen]);

  // Scroll only the list, never the page behind it.
  useEffect(() => {
    if (!isOpen) return;
    const item = list.current.querySelector(`[data-index="${active}"]`);
    if (!item) return;
    const { offsetTop, offsetHeight } = item;
    const { scrollTop, clientHeight } = list.current;
    if (offsetTop < scrollTop + 40) list.current.scrollTop = offsetTop - 40;
    else if (offsetTop + offsetHeight > scrollTop + clientHeight - 8)
      list.current.scrollTop = offsetTop + offsetHeight - clientHeight + 8;
  }, [isOpen, active, fit]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOutside = (event) => !root.current.contains(event.target) && setIsOpen(false);
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [isOpen]);

  const findTyped = (letter) => {
    const now = Date.now();
    const isNew = now - typed.current.at > TYPING_PAUSE;
    const text = (isNew ? "" : typed.current.text) + letter.toLowerCase();
    typed.current = { text, at: now };
    // The same letter again moves to the next match.
    const isRepeat = [...text].every((character) => character === text[0]);
    const search = isRepeat ? text[0] : text;
    const start = (isOpen ? active : Math.max(0, selected)) + (isRepeat ? 1 : 0);
    const order = options.map((_, index) => (start + index) % options.length);
    return order.find((index) => options[index].label.toLowerCase().startsWith(search));
  };

  const handleKeyDown = (event) => {
    const { key } = event;
    if (event.ctrlKey || event.metaKey) return;
    const isTyping = key.length === 1 && (key !== " " || Date.now() - typed.current.at < TYPING_PAUSE);
    const last = options.length - 1;

    if (isTyping && !event.altKey) {
      event.preventDefault();
      const match = findTyped(key);
      if (!isOpen) open();
      if (match !== undefined) setActive(match);
      return;
    }
    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        event.preventDefault();
        open();
      }
      return;
    }
    if (key === "Tab") {
      choose(active);
      return;
    }
    const moves = {
      ArrowDown: () => setActive(Math.min(last, active + 1)),
      ArrowUp: () => (event.altKey ? choose(active) : setActive(Math.max(0, active - 1))),
      PageDown: () => setActive(Math.min(last, active + 8)),
      PageUp: () => setActive(Math.max(0, active - 8)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: () => setIsOpen(false),
    };
    if (!moves[key]) return;
    event.preventDefault();
    event.stopPropagation();
    moves[key]();
  };

  const renderOption = ({ index, label: text, note }) => (
    <li
      key={index}
      id={optionId(index)}
      data-index={index}
      role="option"
      aria-selected={index === selected}
      className={index === active ? "is-active" : undefined}
      onPointerMove={() => index !== active && setActive(index)}
      onClick={() => choose(index)}
    >
      <span>{text}</span>
      {note !== undefined && <small>{note}</small>}
      <CheckIcon aria-hidden="true" />
    </li>
  );

  return (
    <div ref={root} className="dropdown">
      <label id={`${id}-label`} htmlFor={`${id}-button`} className={hideLabel ? "visually-hidden" : undefined}>
        {label}
      </label>
      <button
        ref={button}
        id={`${id}-button`}
        type="button"
        className="field dropdown__button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-required={required || undefined}
        aria-activedescendant={isOpen ? optionId(active) : undefined}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        onKeyDown={handleKeyDown}
        onBlur={() => setIsOpen(false)}
      >
        <span id={`${id}-value`} className={selected < 0 ? "dropdown__placeholder" : undefined}>
          {selected < 0 ? placeholder : options[selected].label}
        </span>
        <ChevronIcon aria-hidden="true" />
      </button>
      {required && (
        // Lets the browser stop the form and say what's missing.
        <input
          className="dropdown__check"
          tabIndex={-1}
          aria-hidden="true"
          required
          value={value}
          onChange={() => {}}
          onFocus={() => button.current.focus()}
        />
      )}
      {isOpen && (
        // Keeping the mouse press from moving focus stops the list closing early.
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          className={fit.up ? "dropdown__list dropdown__list--up" : "dropdown__list"}
          style={{ maxHeight: fit.height, left: fit.left }}
          onMouseDown={(event) => event.preventDefault()}
        >
          {toGroups(options).map(({ name, items }, index) =>
            name ? (
              <li key={name} role="presentation">
                <ul role="group" aria-labelledby={`${id}-group-${index}`}>
                  <li id={`${id}-group-${index}`} role="presentation" className="dropdown__group">
                    {name}
                  </li>
                  {items.map(renderOption)}
                </ul>
              </li>
            ) : (
              items.map(renderOption)
            )
          )}
        </ul>
      )}
    </div>
  );
};

export default Dropdown;
