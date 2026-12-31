import { countFoods, findFoods, showFoodFirst } from "./food";

const keys = (name, description = "") => findFoods({ name, description }).map(({ key }) => key);

test("reads the food from the name before the description", () => {
  expect(keys("Istanbul Kebab", "Near a famous ramen street")).toEqual(["turkish", "ramen"]);
  expect(findFoods({ name: "Apna Karachi", description: "Halal restaurants,Pakistani restaurants,Kebab shops" })[0]).toEqual({
    key: "indian",
    label: "Pakistani food",
  });
});

test("only counts Japanese when it describes the food", () => {
  expect(keys("Sawadee", "Flavors that are familiar to Japanese customers")).toEqual([]);
  expect(keys("Kamome", "A Japanese-style restaurant with a garden")).toEqual(["japanese"]);
});

test("does not find words inside other words", () => {
  expect(keys("Sobahan Store", "Indiana Thaima Arabesque")).toEqual([]);
});

test("a place without a food type gets none", () => {
  expect(keys("Ozzang")).toEqual([]);
});

test("counts places for each food", () => {
  const places = ["Ramen Ouka", "Soba House", "Pizza One"].map((name) => ({ foods: findFoods({ name, description: "" }) }));
  const counts = Object.fromEntries(countFoods(places).map(({ key, count }) => [key, count]));
  expect(counts).toMatchObject({ ramen: 2, western: 1, sushi: 0 });
});

test("shows the chosen food first", () => {
  const place = { foods: findFoods({ name: "Mabrur", description: "Indian and Turkish food" }) };
  expect(showFoodFirst(place, "turkish").foods.map(({ key }) => key)).toEqual(["turkish", "indian"]);
  expect(place.foods[0].key).toBe("indian");
});

test("reads Korean dishes from the Korean name", () => {
  const first = (name, localName) => findFoods({ name, localName, description: "" })[0]?.label;
  expect(first("U Ri", "우리횟집")).toBe("Korean seafood");
  expect(first("Ildossi Dakgalbi-Mia Branch", "")).toBe("Korean chicken");
  expect(first("Kikusushi", "기꾸초밥")).toBe("Sushi");
  // 약초밥상 is a herb table, not 초밥 (sushi), and 인도네시아 is not 인도 (India).
  expect(first("Slow City Herb Table", "슬로시티약초밥상")).toBe("Korean food");
  expect(first("Bali", "인도네시아 식당")).toBeUndefined();
});
