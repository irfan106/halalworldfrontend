import { buildAdditiveIndex } from "./additiveIndex";
import { scanLabel } from "./labelScan";

const index = buildAdditiveIndex([
  { id: "1", code: "E471", number: "471", name: "Mono- and Diglycerides of Fatty Acids", verdict: "doubtful" },
  { id: "2", code: "E322", number: "322", name: "Lecithins", verdict: "source" },
  { id: "3", code: "E1420", number: "1420", name: "Acetylated Starch", verdict: "halal" },
]);
const codes = (text) => scanLabel(text, index).additives.map(({ code }) => code).sort();

test("numbers in brackets are found", () => {
  expect(codes("emulsifiers (322, 471)")).toEqual(["E322", "E471"]);
  expect(codes("乳化剤（322、471(ii) and 1420）")).toEqual(["E1420", "E322", "E471"]);
});

// Product text comes from strangers. None of it may freeze the page.
test.each(["4", "471 ", "(", "(4", "(471", "emulsifier ", "emulsifier: ", "E", "E471(i", " ", "乳化剤", "(4,", "and", "pork/", "same factory "])(
  "a very long label of %j is read quickly",
  (part) => {
    const text = part.repeat(Math.ceil(20000 / part.length));
    const start = Date.now();
    scanLabel(text, index);
    scanLabel(`(${text}`, index);
    expect(Date.now() - start).toBeLessThan(2000);
  }
);
