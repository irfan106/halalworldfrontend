// The site in other languages. English is written where it is used, as
// t("Near me"), and src/locales has the same sentence in each language.
//
// The address says which language a page is in: /ar/near is /near in Arabic,
// and an address without a language is English. scripts/language-pages.js adds
// the words to those pages, so they are there before the first line is drawn.
// A copy stays on the device for the times there is no internet.
import { createStore } from "./createStore";
import { readJson } from "./storage";

export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "ms", name: "Bahasa Melayu" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "ar", name: "العربية", isRightToLeft: true },
  { code: "ur", name: "اردو", isRightToLeft: true },
  { code: "hi", name: "हिन्दी" },
];

const KEPT_WORDS = "halalworld.words";
// The visitor's language, {code}. public/index.html reads it too, and opens an
// address without a language in the one they use.
const choice = createStore("halalworld.language", { code: "" });
const kept = createStore(KEPT_WORDS, { code: "", words: {} });

// {code, words}, from the page or from the build script.
const sent = (typeof window === "undefined" ? global : window).halalWorldWords;
const inAddress = typeof window === "undefined" ? "" : window.location.pathname.split("/")[1];

export const LANGUAGE = LANGUAGES.find(({ code }) => code === (sent?.code || inAddress)) || LANGUAGES[0];

// "/ar/near" from "/near". English keeps its address. Browsers read "//name" and
// "/\\name" as another website, so an address never starts with more than one slash.
export const pathIn = (code, path) => {
  const own = `/${path.replace(/^[/\\\s]+/, "")}`;
  return code === "en" ? own : `/${code}${own === "/" ? "" : own}`;
};

// What comes before every address in this language: "/ar", or nothing.
export const LANGUAGE_BASE = LANGUAGE.code === "en" ? "" : `/${LANGUAGE.code}`;

// Until this version the words were kept together with the choice.
const words = (sent || [kept.get(), choice.get()].find(({ code }) => code === LANGUAGE.code))?.words || {};

// "{count} more" with { count: 3 }. A sentence nobody translated stays English.
export const t = (text, values) => {
  const sentence = words[text] || text;
  return values ? sentence.replace(/\{(\w+)\}/g, (match, name) => (name in values ? values[name] : match)) : sentence;
};

// A sentence with a link or bold words in it: tx("See <a>the list</a>.", { a: (words) => <a>{words}</a> })
export const tx = (text, parts, values) =>
  t(text, values)
    .split(/(<(\w+)>.*?<\/\2>)/)
    .filter((_, index) => index % 3 !== 2)
    .map((piece) => {
      const match = piece.match(/^<(\w+)>(.*?)<\/\1>$/);
      return match ? parts[match[1]](match[2]) : piece;
    });

// Dates, in the language of the page and with the usual digits.
export const DATE_LANGUAGE = { en: "en-GB", ar: "ar-u-nu-latn", ur: "ur-u-nu-latn", hi: "hi-u-nu-latn" }[LANGUAGE.code] || LANGUAGE.code;

const FILES = {
  ms: () => import(/* webpackChunkName: "language-ms" */ "../locales/ms.json"),
  id: () => import(/* webpackChunkName: "language-id" */ "../locales/id.json"),
  ar: () => import(/* webpackChunkName: "language-ar" */ "../locales/ar.json"),
  ur: () => import(/* webpackChunkName: "language-ur" */ "../locales/ur.json"),
  hi: () => import(/* webpackChunkName: "language-hi" */ "../locales/hi.json"),
};

// Opens `path` in another language. The words come first, so without internet
// this fails here and the page stays as it is.
export const setLanguage = async (next, path) => {
  const file = FILES[next];
  if (file) kept.set({ code: next, words: (await file()).default });
  choice.set({ code: next });
  window.location.assign(pathIn(next, path));
};

// Keeps this language and its words for the next visit.
export const keepLanguage = async () => {
  const { code } = LANGUAGE;
  if (code === "en") return;
  // The first language someone opens the site in, until they choose another.
  if (!choice.get().code) choice.set({ code });
  const latest = sent?.words || (await FILES[code]()).default;
  if (kept.get().code !== code || JSON.stringify(latest) !== JSON.stringify(kept.get().words)) kept.set({ code, words: latest });
  // "npm start" sends no words, so the page starts again once they are kept.
  if (Object.keys(words).length === 0 && readJson(KEPT_WORDS, null)?.code === code) window.location.reload();
};
