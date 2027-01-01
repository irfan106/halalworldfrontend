import { QUESTIONS } from "../data/questions";
import { STORE_WORDS } from "../data/storeWords";
import { findVoice, toSpoken } from "./speech";

const voice = (lang, localService, name = lang) => ({ lang, localService, name });

test("a voice on the phone comes before one that needs internet", () => {
  const voices = [voice("en-GB", true), voice("ja-JP", false, "online"), voice("ja_JP", true, "phone")];
  expect(findVoice(voices, "ja").name).toBe("phone");
  expect(findVoice(voices.slice(0, 2), "ja").name).toBe("online");
  expect(findVoice(voices, "ko")).toBeNull();
});

test("line break marks aren't spoken", () => {
  expect(toSpoken("豚肉は|入っていますか？")).toBe("豚肉は入っていますか？");
});

test("both languages ask the same questions, each with three answers", () => {
  const ids = ({ start, food, place }) => [start, ...food, ...place].map(({ id }) => id);
  expect(ids(QUESTIONS.jp)).toEqual(ids(QUESTIONS.sk));
  Object.values(QUESTIONS).forEach(({ start, food, place }) =>
    [start, ...food, ...place].forEach(({ answers }) =>
      expect(answers.map(([, , tone]) => tone).sort()).toEqual(["bad", "good", "unknown"])
    )
  );
  Object.values(STORE_WORDS).forEach(({ answers }) => expect(answers.map(([, , tone]) => tone)).toEqual(["bad", "good", "unknown"]));
});
