import { additivePath, describeNames, GROUPS, groupOf, mergeAdditives, searchAdditives, similarAdditives, toAdditive } from "./additives";
import { buildAdditiveIndex, findByNumber as lookUp } from "./additiveIndex";
import { listFindings, scanLabel, summarise } from "./labelScan";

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
  expect(lookUp(index, "150c").code).toBe("E150(a-d)");
  expect(lookUp(index, "471a").code).toBe("E471");
  expect(lookUp(index, "160")).toBeUndefined();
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

test("joins double records and keeps the stricter answer", () => {
  const [blue, nisin, ...others] = mergeAdditives(
    [
      { _id: "a", Number: "E133", Name: "Brilliant Blue", HalalStatusSecond: "Colouring: Synthetic blue colouring", Tag: "Halal" },
      { _id: "b", Number: "E234", Name: "Nisin*", Tag: "Doubtful" },
      { _id: "c", Number: "133", HalalStatusFirst: "Halal if dry. Mushbooh if used as liquid", Type: "Colors", Tag: "Doubtful" },
      { _id: "d", Number: "234", HalalStatusFirst: "Halal", Tag: "Halal" },
    ].map(toAdditive)
  );
  expect(others).toEqual([]);
  expect(blue).toMatchObject({
    code: "E133",
    name: "Brilliant Blue",
    note: "Halal if dry. Doubtful if used as liquid",
    job: "Colouring",
    source: "Synthetic blue colouring",
    verdict: "doubtful",
  });
  expect(nisin).toMatchObject({ name: "Nisin", verdict: "doubtful" });
});

test("searches by number, name and block", () => {
  const found = (options) => searchAdditives(additives, options).map(({ code }) => code);
  expect(found({ query: "e-47" })).toEqual(["E471", "E476"]);
  expect(found({ query: "citric" })).toEqual(["E330"]);
  expect(found({ group: "colours" })).toEqual(["E120", "E150(a-d)", "E160a"]);
  expect(found({ group: "thickeners", query: "gelatine" })).toEqual(["E441"]);
  expect(groupOf({ number: "1510" })).toBe("starches");
  expect(GROUPS.every(({ key, from }) => groupOf({ number: String(from) }) === key)).toBe(true);
});

test("sums up a label by its worst ingredient", () => {
  const answer = (text) => {
    const findings = listFindings(scanLabel(text, index));
    return [summarise(findings)[0], findings.map(({ code }) => code)];
  };
  expect(answer("citric acid, E471, E120")).toEqual(["haram", ["E120", "E471", "E330"]]);
  expect(answer("citric acid, wine")).toEqual(["check", ["wine", "E330"]]);
  expect(answer("citric acid")).toEqual(["fine", ["E330"]]);
  expect(answer("water")).toEqual(["empty", []]);
  expect(answer("E999")).toEqual(["check", ["E999"]]);
});

test("puts the notes in plain words", () => {
  const note = (text) => toAdditive({ _id: "x", Number: "E1", HalalStatusFirst: text, Tag: "Doubtful" }).note;
  expect(note("Mushbooh, Halal if it is from plant fat, Haraam if it is from porkl fat")).toBe(
    "Halal if it is from plant fat, haram if it is from pork fat"
  );
  expect(note("Mushbooh, it is a mix")).toBe("It is a mix");
  expect(note("Haraam according to Hanafi Fiqqah")).toBe("Haram according to Hanafi fiqh");
});

test("knows wine and beer in Japanese and Korean", () => {
  const meanings = scanLabel("赤ワイン、ビール, 와인, 맥주", index).warnings.map(({ meaning }) => meaning);
  expect(meanings.sort()).toEqual(["Beer", "Beer", "Wine", "Wine"]);
});

test("gives every additive a clean address and close neighbours", () => {
  const byCode = (code) => additives.find((item) => item.code === code);
  expect(["E471", "E150(a-d)", "E160a"].map((code) => additivePath(byCode(code)))).toEqual([
    "/numbers/e471",
    "/numbers/e150-a-d",
    "/numbers/e160a",
  ]);
  expect(similarAdditives(additives, byCode("E120")).map(({ code }) => code)).toEqual(["E150(a-d)", "E160a"]);
});

test("a number is found by the names labels give it", () => {
  const find = (query) => searchAdditives(additives, { query }).map(({ code }) => code);
  ["ins 330", "INS330", "e-330", "food acid 330", "acidity regulator (330)", "330"].forEach((query) =>
    expect(find(query)).toEqual(["E330"])
  );
  expect(find("citric")).toEqual(["E330"]);
  expect(codes("Colour 120, emulsifier: 471, water 330 ml")).toEqual(["E120", "E471"]);
  expect(codes("colour 120% natural")).toEqual([]);
});

test("other names come from the number and what the additive does", () => {
  expect(describeNames({ number: "471", job: "Emulsifier, stabiliser" })).toBe(
    "Labels can also say INS 471, emulsifier 471, stabiliser 471 or only 471."
  );
  expect(describeNames({ number: "150(a-d)", job: "" })).toBe("Labels can also say INS 150 or only 150.");
});

test("meat is noticed, and fruit pulp, fish and eggs are not", () => {
  const meanings = (text) => scanLabel(text, index).warnings.map(({ meaning }) => meaning);
  expect(meanings("Harina, sal, carne deshidratada")).toEqual(["Meat, kind not given"]);
  expect(meanings("チキンエキス、牛肉")).toHaveLength(2);
  expect(meanings("farine, viande de porc")).toEqual(["Pork", "Meat, kind not given"]);
  expect(meanings("果肉、魚肉、鶏卵、牛乳、콩고기, sugar alcohol")).toEqual([]);
});

test("pork in a factory note is not called an ingredient", () => {
  const read = (text) => listFindings(scanLabel(text, index)).map(({ status, verdict }) => [status, verdict]);
  const note = [["warning", "Not an ingredient"]];
  expect(read("이 제품은 땅콩, 우유, 닭고기, 돼지고기, 쇠고기를 사용한 제품과 같은 제조시설에서 제조")).toEqual(note);
  expect(read("돼지고기 혼입 가능.")).toEqual(note);
  expect(read("本品製造工場では豚肉を含む製品を生産しています。")).toEqual(note);
  expect(read("Made in a facility that also handles pork.")).toEqual(note);
  // In the ingredients it stays haram, whatever the note says.
  const haram = [["haram", "Haram"]];
  expect(read("豚肉、食塩 本品製造工場では豚肉を含む製品を生産しています。")).toEqual(haram);
  expect(read("돼지고기 92%, 정제수. 이 제품은 돼지고기를 사용한 제품과 같은 제조시설에서")).toEqual(haram);
  expect(read("이 제품은 돼지고기를 함유하고 있으며 우유를 사용한 제품과 같은 제조시설")).toEqual(haram);
  expect(read("(一部に小麦・豚肉を含む)")).toEqual(haram);
  expect(read("vegetable shortening (may contain lard)")).toEqual(haram);
});

test("a language we can't read never looks like a pass", () => {
  const headline = (text) => {
    const result = scanLabel(text, index);
    return summarise(listFindings(result), result)[0];
  };
  expect(headline("Zucker, Weizenmehl, E330")).toBe("check");
  expect(headline("сахар, мука пшеничная, E330")).toBe("check");
  expect(headline("đường, muối, bột mì, E330")).toBe("check");
  // Chinese is read, and finding nothing in it is still no pass.
  expect(headline("白砂糖、小麦粉、食用植物油、食用盐、食品添加剂")).toBe("empty");
  expect(headline("Sugar, water, E330")).toBe("fine");
  expect(headline("砂糖、小麦粉、しょうゆ、E330")).toBe("fine");
});

test("an emulsifier or fat without a source is a warning", () => {
  const meanings = (text) => scanLabel(text, index).warnings.map(({ meaning }) => meaning);
  expect(meanings("sucre, EMULSIFIANT, sel")).toEqual(["Emulsifier, source not given"]);
  expect(meanings("sugar, emulsifiers")).toEqual(["Emulsifier, source not given"]);
  expect(meanings("emulsifier (471), emulsifier: soy lecithin, emulsifier 471")).toEqual([]);
  expect(meanings("shortening, animal fat")).toHaveLength(2);
  expect(meanings("vegetable shortening")).toEqual([]);
});

test("additives are known by their Japanese and Korean names", () => {
  expect(codes("コチニール色素、グリセリン脂肪酸エステル")).toEqual(["E120", "E471"]);
  expect(codes("유화제(글리세린지방산에스테르), 코치닐추출색소")).toEqual(["E120", "E471"]);
});

test("an emulsifier from soy is not called unknown", () => {
  expect(scanLabel("乳化剤（大豆由来）、砂糖", index).warnings).toEqual([]);
  expect(scanLabel("乳化剤、大豆", index).warnings).toHaveLength(1);
});

test("gelatin from fish is not called unknown", () => {
  const { warnings } = scanLabel("피쉬젤라틴, フィッシュゼラチン, fish gelatin", index);
  expect(warnings).toEqual([]);
  expect(scanLabel("fish gelatin", index).additives).toEqual([]);
});

describe("Chinese, Thai, Malay and Indonesian labels", () => {
  const meanings = (text) => scanLabel(text, index).warnings.map(({ meaning }) => meaning);
  const tone = (text) => {
    const result = scanLabel(text, index);
    return summarise(listFindings(result), result)[0];
  };

  test("pork is haram in each one", () => {
    ["小麦粉、猪肉、食盐", "麵粉、豬油、鹽", "แป้งสาลี, เนื้อหมู, เกลือ", "น้ำมันหมู", "tepung, daging babi, garam", "Mengandungi lemak babi"].forEach((text) =>
      expect(tone(text)).toBe("haram")
    );
  });

  test("gelatin, alcohol and meat are to check", () => {
    expect(meanings("白砂糖、明胶、料酒、鸡肉")).toEqual(["Gelatin, source not given", "Cooking alcohol", "Chicken, not marked halal"]);
    expect(meanings("砂糖、動物膠、米酒")).toEqual(["Gelatin, source not given", "Rice wine"]);
    expect(meanings("น้ำตาล, เจลาตินชนิดรับประทานได้, แอลกอฮอล์, เนื้อวัว")).toHaveLength(3);
    expect(meanings("gula, arak masak, ekstrak ayam, lemak sapi")).toHaveLength(3);
    expect(meanings("しょうゆ、酒、砂糖")).toEqual(["Alcohol"]);
  });

  test("words that only look like them are left alone", () => {
    expect(meanings("肉桂、鸡蛋、椰肉、肉豆蔻、酒石酸、甘油三酯、魚明膠、鸡全蛋粉、啤酒花、人造牛油")).toEqual([]);
    expect(meanings("12/3 หมู่ 4 ไข่ไก่, น้ำตาล 5 กรัม, น้ำนมโค")).toEqual([]);
    expect(meanings("susu lembu, telur ayam, daging ikan, lelemak sayuran, garam, gula")).toEqual([]);
    expect(codes("甘油三酯")).toEqual([]);
  });

  test("additives by name, by INS number and in brackets", () => {
    expect(codes("乳化剂(单，双甘油脂肪酸酯)、胭脂虫红、卵磷脂")).toEqual(expect.arrayContaining(["E120", "E471"]));
    // 胭脂红 is E124, a made colour.
    expect(codes("胭脂红")).toEqual([]);
    expect(codes("อิมัลซิไฟเออร์ (INS 471), สี (INS 120)")).toEqual(["E120", "E471"]);
    expect(codes("Pengemulsi (471, 476), pewarna 120")).toEqual(expect.arrayContaining(["E120", "E471", "E476"]));
    expect(codes("酸度調節劑（330、331）")).toContain("E330");
    expect(codes("mono dan digliserida, karmin")).toEqual(["E120", "E471"]);
  });

  test("an emulsifier is only unknown when nothing names it", () => {
    expect(meanings("乳化剂、食用盐")).toEqual(["Emulsifier, source not given"]);
    expect(meanings("gula, pengemulsi, garam, อิมัลซิไฟเออร์)")).toHaveLength(2);
    expect(meanings("乳化剂(大豆磷脂), pengemulsi nabati (lesitin), อิมัลซิไฟเออร์ เลซิทินจากถั่วเหลือง")).toEqual([]);
  });

  test("pork handled in the same factory isn't called an ingredient", () => {
    [
      "白砂糖。本产品生产线也加工含有猪肉的产品。",
      "น้ำตาล. ผลิตในโรงงานที่มีการใช้เนื้อหมู",
      "Gula. Pada proses pembuatannya bersinggungan dan/atau menggunakan fasilitas bersama dengan bahan bersumber babi.",
    ].forEach((text) => expect(listFindings(scanLabel(text, index)).map(({ verdict }) => verdict)).toEqual(["Not an ingredient"]));
    expect(tone("猪肉、食盐。本产品生产线也加工含有猪肉的产品。")).toBe("haram");
  });

  test("bacon that names another animal isn't called pork", () => {
    expect(tone("turkey bacon, salt")).toBe("check");
    expect(tone("bacon, salt")).toBe("haram");
  });
});
