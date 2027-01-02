import { LANGUAGES } from "../lib/i18n";
import listWords from "./words";

const words = listWords();
const holes = (text) => (text.match(/\{\w+\}|<\/?\w+>/g) || []).sort().join(" ");

test.each(LANGUAGES.filter(({ code }) => code !== "en").map(({ code }) => code))("%s has every sentence and nothing else", (code) => {
  const translated = require(`./${code}.json`);
  expect(words.filter((sentence) => !translated[sentence])).toEqual([]);
  expect(Object.keys(translated).filter((sentence) => !words.includes(sentence))).toEqual([]);
  // Names, numbers and links must survive the translation.
  expect(words.filter((sentence) => holes(sentence) !== holes(translated[sentence]))).toEqual([]);
});
