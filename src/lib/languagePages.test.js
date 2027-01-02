import { LANGUAGE, LANGUAGE_BASE, pathIn } from "./i18n";
import { hasLanguagePages } from "./languagePages";

test("only translated pages have a page in every language", () => {
  const yes = ["/", "/near", "/qibla", "/restaurants/jp", "/restaurants/jp/kyoto", "/mosques/cand/toronto", "/shops/sk"];
  const no = ["/restaurants", "/restaurants/jp/66093f53f0ba9b88a9b69563", "/mosques/xx", "/shops/jp/kyoto", "/numbers", "/trip/ramadan", "/travel-prayers", "/saved", "/near/me"];
  expect(yes.filter((path) => !hasLanguagePages(path))).toEqual([]);
  expect(no.filter(hasLanguagePages)).toEqual([]);
});

test("a language comes first in the address, and English has none", () => {
  expect([pathIn("ar", "/"), pathIn("ar", "/near"), pathIn("en", "/near")]).toEqual(["/ar", "/ar/near", "/near"]);
  expect([LANGUAGE.code, LANGUAGE_BASE]).toEqual(["en", ""]);
});

test("a made-up address can't lead to another website", () => {
  ["//evil.example", "/\\\\evil.example", "\\\\evil.example", "///evil.example/a", "/\t/evil.example"].forEach((path) =>
    ["en", "ar"].forEach((code) => expect(new URL(pathIn(code, path), "https://halal-world.co.in").origin).toBe("https://halal-world.co.in"))
  );
});

test("the address decides the language", () => {
  window.history.pushState(null, "", "/ar/near");
  jest.isolateModules(() => {
    const arabic = require("./i18n");
    expect([arabic.LANGUAGE.code, arabic.LANGUAGE_BASE]).toEqual(["ar", "/ar"]);
  });
  window.history.pushState(null, "", "/");
});
