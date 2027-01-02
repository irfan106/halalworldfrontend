import CHECKED from "../data/additives.json";
import { listAdditives } from "./additiveList";
import { ANSWERS, VERDICTS } from "./additives";
import { buildAdditiveIndex, findByNumber as lookUp } from "./additiveIndex";
import { scanLabel } from "./labelScan";

const rows = [
  { _id: "1", Number: "E469", Name: "Sodium Caseinate", HalalStatusSecond: "Emulsifier: Derived from the protein of cow's milk", Tag: "Halal" },
  { _id: "2", Number: "E150(a-d)", Name: "Caramel", HalalStatusFirst: "Halal", Tag: "Halal" },
  { _id: "3", Number: "E150", Name: "Caramel", Tag: "Halal" },
  { _id: "4", Number: "E330", Name: "Citric Acid*", HalalStatusFirst: "Halal", Tag: "Halal" },
  { _id: "5", Number: "E107", Name: "Yellow 2G", Tag: "Halal" },
  { _id: "6", Number: "E441", Name: "Gelatine*", Tag: "Doubtful" },
  { _id: "8", Number: "E120", Name: "Cochineal/Carmines (C.I. 75470)", HalalStatusFirst: "Haraam according to Hanafi Fiqqah", Tag: "Haram" },
  { _id: "9", Number: "E904", Name: "Shellac*", Tag: "Doubtful" },
  { _id: "7", Number: "E110", Name: "Sunset Yellow", HalalStatusFirst: "Halal if used as 100% dry color. Mushbooh if used as liquid color, the solvent has to be Halal", Tag: "Halal" },
];
const additives = listAdditives(rows);
const index = buildAdditiveIndex(additives);
const get = (code) => additives.find((additive) => additive.code === code);

test("corrects wrong records and drops doubles", () => {
  expect(get("E469").name).toMatch(/Carboxymethylcellulose/);
  expect(get("E469").source).toMatch(/cellulose/);
  expect(get("E150(a-d)")).toBeUndefined();
  expect(lookUp(index, "150d").code).toBe("E150");
});

test("says so when a halal authority disagrees", () => {
  expect(get("E330").verdict).toBe("halal");
  expect(get("E330").note).toMatch(/MUIS/);
  expect(get("E110").note).toBe("Halal as a dry powder. In a liquid colour, what it's dissolved in has to be halal too. The International Islamic Fiqh Academy allows a small amount of alcohol for this.");
});

test("doesn't settle what scholars disagree on", () => {
  ["E120", "E904"].forEach((code) => {
    expect(get(code).verdict).toBe("differ");
    expect(get(code).note).toMatch(/Indonesia/);
  });
  expect(additives.filter(({ verdict }) => verdict === "haram")).toEqual([]);
});

test("adds missing numbers, in order and once each", () => {
  expect(get("E955")).toMatchObject({ id: "E955", number: "955", verdict: "halal" });
  expect(new Set(additives.map(({ code }) => code)).size).toBe(additives.length);
  const numbers = additives.map(({ number }) => parseInt(number, 10));
  expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
});

test("marks what the UK doesn't approve", () => {
  expect(get("E107").notApprovedInUk).toBe(true);
  expect(get("E330").notApprovedInUk).toBeUndefined();
});

test("finds a number by the other codes labels use", () => {
  const codes = (text) => scanLabel(text, index).additives.map(({ code }) => code);
  expect(codes("INS 428")).toEqual(["E441"]);
  expect(codes("sweetener (960a), E927b")).toEqual(["E960", "E927b"]);
  expect(codes("benzyl alcohol")).toEqual(["E1519"]);
  expect(scanLabel("benzyl alcohol", index).warnings).toEqual([]);
});

test("every checked record has a known answer, and says why when it isn't halal", () => {
  const incomplete = CHECKED.added.filter(({ name, job, source, verdict }) => !(name && job && source && VERDICTS[verdict] && ANSWERS[verdict]));
  const unexplained = CHECKED.added.filter(({ verdict, note }) => ["depends", "doubtful", "differ", "haram"].includes(verdict) && !note);
  const unknown = Object.values(CHECKED.corrected).filter(({ verdict }) => verdict && !VERDICTS[verdict]);
  expect([incomplete, unexplained, unknown]).toEqual([[], [], []]);
});
