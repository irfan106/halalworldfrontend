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

test("the barcode says which language the packet is in", () => {
  const raw = { lang: "en", ingredients_text_en: "sugar" };
  expect(toProduct({ ...raw, code: "6901234567892", ingredients_text_zh: "白砂糖" }).ingredients).toBe("白砂糖");
  expect(toProduct({ ...raw, code: "8851234567890", ingredients_text_th: "น้ำตาล" }).ingredients).toBe("น้ำตาล");
  expect(toProduct({ ...raw, code: "9551234567890", ingredients_text_ms: "Gula, _Susu_ Lembu" }).ingredients).toBe("Gula, Susu Lembu");
});

test("a Korean product without ingredients is looked up in Korea's data", async () => {
  const { lookUpProduct } = require("./products");
  const answers = { korea: { name: "초코파이", brand: "오리온", ingredients: "설탕, 젤라틴", updated: "2025-12-05" } };
  global.fetch = jest.fn(async (url) =>
    url.includes("korea-product")
      ? { ok: Boolean(answers.korea), json: async () => answers.korea }
      : { ok: true, json: async () => ({ status: 1, product: { product_name: "Choco Pie", image_front_small_url: "https://x/y.jpg" } }) }
  );
  expect(await lookUpProduct("8801117534912")).toMatchObject({
    name: "Choco Pie", image: "https://x/y.jpg", ingredients: "설탕, 젤라틴", source: "korea", updated: "December 2025",
  });
  // Not set up, or unknown there: what Open Food Facts has still shows.
  answers.korea = null;
  expect(await lookUpProduct("8801117534912")).toMatchObject({ name: "Choco Pie", ingredients: "", source: "off" });
  fetch.mockClear();
  await lookUpProduct("4901234567894");
  expect(fetch).toHaveBeenCalledTimes(1);
});
