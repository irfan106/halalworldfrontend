// The site in other languages. English is written where it is used, as
// t("Near me"), and src/locales has the same sentence in each language.
// The chosen language's words are kept on the device, so they are there before
// the first line is drawn, also without internet. English loads nothing.
import { createStore } from "./createStore";

export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "ms", name: "Bahasa Melayu" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "ar", name: "العربية", isRightToLeft: true },
  { code: "ur", name: "اردو", isRightToLeft: true },
  { code: "hi", name: "हिन्दी" },
];

const ENGLISH = { code: "en", words: {} };
const store = createStore("halalworld.language", ENGLISH);
const { code, words } = store.get();

export const LANGUAGE = LANGUAGES.find((language) => language.code === code) || LANGUAGES[0];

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

// Everything on the page was drawn in the old language, so it starts again.
export const setLanguage = async (next) => {
  const file = FILES[next];
  store.set(file ? { code: next, words: (await file()).default } : ENGLISH);
  window.location.reload();
};

// Words added since the last visit, ready for the next one.
export const refreshWords = async () => {
  const file = FILES[LANGUAGE.code];
  if (!file) return;
  const latest = (await file()).default;
  if (JSON.stringify(latest) !== JSON.stringify(words)) store.set({ code: LANGUAGE.code, words: latest });
};
