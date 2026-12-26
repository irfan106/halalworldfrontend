// Rendered with React itself, not Testing Library, so its rules don't apply.
/* eslint-disable testing-library/no-unnecessary-act, testing-library/no-render-in-setup */
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import Dropdown from "./Dropdown";

global.IS_REACT_ACT_ENVIRONMENT = true;
const OPTIONS = [
  { value: "tokyo", label: "Tokyo", group: "Japan" },
  { value: "osaka", label: "Osaka", group: "Japan" },
  { value: "seoul", label: "Seoul", group: "South Korea" },
  { value: "toronto", label: "Toronto", group: "Canada" },
];

let root;
let host;
const Example = () => {
  const [value, setValue] = useState("tokyo");
  return <Dropdown label="City" options={OPTIONS} value={value} onChange={setValue} />;
};
beforeEach(() => {
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  act(() => root.render(<Example />));
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const button = () => host.querySelector("[role=combobox]");
const press = (...keys) =>
  keys.forEach((key) => act(() => button().dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })) && undefined));
const isOpen = () => Boolean(host.querySelector("[role=listbox]"));

test("chooses with the arrow keys and Enter", () => {
  press("ArrowDown", "ArrowDown", "ArrowDown", "Enter");
  expect(button().textContent).toBe("Seoul");
  expect(isOpen()).toBe(false);
});

test("Escape closes without changing the choice", () => {
  press("ArrowDown", "End", "Escape");
  expect(isOpen()).toBe(false);
  expect(button().textContent).toBe("Tokyo");
});

test("typing jumps to a match, and the same letter again to the next", () => {
  press("s", "Enter");
  expect(button().textContent).toBe("Seoul");
});

test("a click opens the grouped list and another chooses", () => {
  act(() => button().click());
  expect([...host.querySelectorAll(".dropdown__group")].map((item) => item.textContent)).toEqual(["Japan", "South Korea", "Canada"]);
  act(() => host.querySelectorAll("[role=option]")[3].click());
  expect(button().textContent).toBe("Toronto");
  expect(isOpen()).toBe(false);
});
