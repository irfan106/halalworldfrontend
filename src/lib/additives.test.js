import { buildAdditiveIndex, findByNumber, scanLabel, toAdditive } from "./additives";

const additives = [
  { _id: "1", Number: "E120", Name: "Cochineal/Carmines (C.I. 75470)", HalalStatusFirst: "Haraam according to Hanafi Fiqqah", Tag: "Haram" },
  { _id: "2", Number: "E471", Name: "Mono-and Diglycerides of Fatty Acids*", HalalStatusFirst: "Mushbooh, Halal if it is from plant fat", Tag: "Doubtful" },
  { _id: "3", Number: "E330", Name: "Citric Acid*", HalalStatusFirst: "Halal", Tag: "Halal" },
  { _id: "4", Number: "E150(a-d)", Name: "Caramel", HalalStatusFirst: "Halal", Tag: "Halal" },
  { _id: "5", Number: "E160a", Name: "Alpha-/Beta-/Gamma-Carotene", HalalStatusFirst: "Halal if used as 100% dry color. Mushbooh if used as liquid", Tag: "Halal" },
  { _id: "6", Number: "476", Name: null, HalalStatusFirst: null, Tag: "Doubtful" },
  { _id: "7", Number: "E441", Name: "Gelatine*", Tag: "Doubtful" },
].map(toAdditive);
const index = buildAdditiveIndex(additives);
const codes = (text) => scanLabel(text, index).additives.map((a) => a.code);

test("reads codes written in different ways", () => {
  expect(codes("Colour E120, acid (E330), INS 476")).toEqual(["E120", "E476", "E330"]);
  expect(codes("emulsifier (471), e-330")).toEqual(["E471", "E330"]);
  expect(codes("E471(ii)")).toEqual(["E471"]);
});

test("does not lose neighbouring matches", () => {
  expect(codes("E330,E471,E120")).toEqual(["E120", "E471", "E330"]);
});

test("ignores numbers that are not additives", () => {
  expect(codes("Net weight 330 g (2024), code AE120")).toEqual([]);
});

test("reads ranges and falls back to the base number", () => {
  expect(findByNumber(index, "150c").code).toBe("E150(a-d)");
  expect(findByNumber(index, "471a").code).toBe("E471");
  expect(findByNumber(index, "160")).toBeUndefined();
});

test("recognises additive names on labels", () => {
  expect(codes("Sugar, citric acid, gelatin")).toEqual(["E441", "E330"]);
  expect(codes("mono- and diglycerides")).toEqual(["E471"]);
});

test("never shows a conditional additive as plain halal", () => {
  expect(additives.find((a) => a.code === "E160a").verdict).toBe("depends");
  expect(additives.find((a) => a.code === "E330").verdict).toBe("halal");
});

test("flags pork and alcohol in English, Japanese and Korean", () => {
  const meanings = (text) => scanLabel(text, index).warnings.map((w) => w.meaning);
  expect(meanings("Pork,wine, champagne, graham flour")).toEqual(["Pork", "Wine"]);
  expect(meanings("小麦粉、豚肉、みりん")).toEqual(["Pork", "Mirin (rice wine)"]);
  expect(meanings("밀가루, 돼지고기, 젤라틴")).toEqual(["Pork", "Gelatin, source not given"]);
});

test("lists unknown codes and keeps the label text intact", () => {
  const text = "Water, E9999, sugar, E330.";
  const result = scanLabel(text, index);
  expect(result.unknownCodes).toEqual(["E9999"]);
  expect(result.segments.map((s) => s.text).join("")).toBe(text);
});

test("marks pork as haram and unnamed sources as a warning", () => {
  const { warnings } = scanLabel("ゼラチン、豚脂", index);
  expect(warnings.map((w) => [w.word, w.status])).toEqual([["豚脂", "haram"], ["ゼラチン", "warning"]]);
});
