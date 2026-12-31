import { joinLines } from "./labelText";
import { expandShortCode, isBarcode, toProduct } from "./products";

test("a misread barcode is noticed", () => {
  expect(["4902105033722", "8801043014809", "45207099", "036000291452"].every(isBarcode)).toBe(true);
  expect(["4902105033723", "490210503372", "hello", ""].some(isBarcode)).toBe(false);
});

test("short codes become full ones", () => {
  expect(expandShortCode("04252614")).toBe("042100005264");
  expect(isBarcode(expandShortCode("04252614"))).toBe(true);
});

test("ingredients come in the packet's language when we can read it", () => {
  const raw = { code: "1", ingredients_text: "x", ingredients_text_en: "Pork", ingredients_text_ko: "돼지고기" };
  expect(toProduct({ ...raw, lang: "ko" }).ingredients).toBe("돼지고기");
  expect(toProduct({ ...raw, lang: "es" }).ingredients).toBe("돼지고기");
  expect(toProduct({ code: "4902888116322", lang: "fr", ingredients_text_fr: "sucre", ingredients_text_ja: "砂糖" }).ingredients).toBe("砂糖");
  expect(toProduct({ code: "1", lang: "es", ingredients_text: "carne" }).ingredients).toBe("carne");
  expect(toProduct({ code: "1" })).toMatchObject({ name: "", ingredients: "", updated: "" });
});

test("words split over two lines are joined again", () => {
  expect(joinLines("砂糖、ゼラ\nチン、\n豚 肉")).toBe("砂糖、ゼラチン、豚 肉");
  expect(joinLines("설탕, 젤라\n틴")).toBe("설탕, 젤라틴");
  expect(joinLines("sugar, gela-\ntin,\nsalt\nE471")).toBe("sugar, gelatin, salt E471");
});
