// Finds E-numbers, additive names and a few warning words in label text.
import { escapeRegex, findByNumber } from "./additiveIndex";
import { byStrictness, JOB_NAMES, VERDICTS } from "./additives";
import { t } from "./i18n";
import { HARMLESS_WORDS, isOtherLanguage, LOCAL_ADDITIVES, SHARED_FACTORY, UNNAMED_EMULSIFIER, UNNAMED_EMULSIFIER_MEANING, WARNING_WORDS } from "./labelWords";

const isLatin = (text) => /^[ -\u024f]+$/.test(text);

// Group 1 of every pattern is the character before the match. Lookbehind would
// be simpler, but it breaks the whole app on Safari before 16.4.
const CODE_PATTERN = /(^|[^\p{L}\d])((?:E|INS)[\s-]?(\d{3,4})([a-g])?(?![\p{L}\d])(?:\s?\([ivx]+\))?)/giu;
// "colour 129", "Thickener: 1420"
const JOB_NUMBER_PATTERN = new RegExp(
  `((?:${JOB_NAMES.flatMap(([, names]) => names).join("|")}|preservatives|colou?rs|emulsifiers|stabili[sz]ers?|thickeners|humectants|pengemulsi|penstabil|pemekat|pengental|pewarna|pengawet)[\\s:]+)(\\d{3,4}[a-g]?)(?![\\p{L}\\d%])`,
  "giu"
);
// "(471)", "(322, 476)", "（300、301）": brackets with only numbers in them.
// (?!\d) matters: a long row of digits could otherwise be split in so many ways
// that the page freezes.
const BRACKETED_NUMBERS = /[(（]((?:\d{3,4}(?!\d)[a-g]?(?:\s?\([ivx]+\))?|[\s,，、;/&+]|and|dan|และ)+)[)）]/gi;
const BARE_NUMBER = /()(\d{3,4}[a-g]?)/gi;

const labelWords = [...WARNING_WORDS.map(([word]) => word), ...HARMLESS_WORDS].sort((a, b) => b.length - a.length);
const LATIN_WARNING_PATTERN = new RegExp(
  `(^|[^\\p{L}])(${labelWords.filter(isLatin).join("|")})(?![\\p{L}])`,
  "giu"
);
// Japanese and Korean do not separate words with spaces, so match anywhere.
const OTHER_WARNING_PATTERN = new RegExp(`()(${labelWords.filter((word) => !isLatin(word)).map(escapeRegex).join("|")})`, "gu");
const LOCAL_NUMBERS = new Map(LOCAL_ADDITIVES);
const LOCAL_ADDITIVE_PATTERN = new RegExp(
  `()(${[...LOCAL_NUMBERS.keys()].sort((a, b) => b.length - a.length).join("|")})`,
  "gu"
);
const WARNING_MEANING = new Map(WARNING_WORDS);

// Pork is never halal. Alcohol and unnamed sources need a closer look.
const getWarningStatus = (meaning) =>
  /^(pork|lard|bacon|ham)\b/i.test(meaning) ? "haram" : "warning";

export const scanLabel = (text, index) => {
  const hits = [];
  const factory = [...text.matchAll(SHARED_FACTORY)].map((match) => [match.index, match.index + match[0].length]);
  const isFactory = (position) => factory.some(([start, end]) => position >= start && position < end);
  const add = (match, hit) => {
    const start = match.index + match[1].length;
    hits.push({ start, end: start + match[2].length, ...hit });
  };

  for (const match of text.matchAll(CODE_PATTERN)) {
    const number = match[3] + (match[4] || "");
    const additive = findByNumber(index, number);
    add(match, additive ? { additive } : { unknownCode: `E${number}` });
  }
  // "emulsifier (471)": a bare number only counts if we recognise it.
  const addNumber = (match, offset = 0) => {
    const additive = findByNumber(index, match[2]);
    if (additive) add({ ...match, index: match.index + offset }, { additive });
  };
  for (const match of text.matchAll(JOB_NUMBER_PATTERN)) addNumber(match);
  for (const group of text.matchAll(BRACKETED_NUMBERS)) {
    for (const match of group[1].matchAll(BARE_NUMBER)) addNumber(match, group.index + 1);
  }
  if (index.namePattern) {
    for (const match of text.matchAll(index.namePattern)) {
      add(match, { additive: index.byName.get(match[2].toLowerCase()) });
    }
  }
  for (const match of text.matchAll(LOCAL_ADDITIVE_PATTERN)) {
    const additive = findByNumber(index, LOCAL_NUMBERS.get(match[2]));
    if (additive) add(match, { additive });
  }
  [LATIN_WARNING_PATTERN, OTHER_WARNING_PATTERN].forEach((pattern) => {
    for (const match of text.matchAll(pattern)) {
      const meaning = WARNING_MEANING.get(match[2].toLowerCase());
      if (!meaning) add(match, { harmless: true });
      else if (!isFactory(match.index)) add(match, { warning: meaning, status: getWarningStatus(meaning) });
      // Only pork is worth a mention when it's another product's ingredient.
      else if (getWarningStatus(meaning) === "haram")
        add(match, { warning: `${meaning}, handled in the same factory`, status: "warning", shared: true });
    }
  });

  UNNAMED_EMULSIFIER.forEach((pattern) => {
    for (const match of text.matchAll(pattern)) add(match, { warning: UNNAMED_EMULSIFIER_MEANING, status: "warning" });
  });

  // Keep the earliest, longest match where matches overlap.
  hits.sort((a, b) => a.start - b.start || b.end - a.end);
  const segments = [];
  const additives = new Map();
  const warnings = new Map();
  const unknownCodes = new Set();
  let position = 0;
  hits.forEach((hit) => {
    if (hit.start < position) return;
    if (hit.harmless) {
      segments.push({ text: text.slice(position, hit.end) });
      position = hit.end;
      return;
    }
    if (hit.start > position) segments.push({ text: text.slice(position, hit.start) });
    const word = text.slice(hit.start, hit.end);
    segments.push({
      text: word,
      status: hit.additive
        ? hit.additive.verdict
        : hit.warning
        ? hit.status
        : "unknown",
    });
    if (hit.additive) additives.set(hit.additive.id, hit.additive);
    else if (hit.warning) {
      // The same word as an ingredient counts more than in a factory note.
      const known = warnings.get(word.toLowerCase());
      if (!known || known.shared) {
        warnings.set(word.toLowerCase(), {
          word,
          meaning: hit.warning,
          status: hit.status,
          ...(hit.shared && { shared: true }),
        });
      }
    } else unknownCodes.add(hit.unknownCode);
    position = hit.end;
  });
  if (position < text.length) segments.push({ text: text.slice(position) });

  return {
    segments,
    additives: [...additives.values()].sort(byStrictness),
    warnings: [...warnings.values()].sort((a, b) => a.status.localeCompare(b.status)),
    unknownCodes: [...unknownCodes],
    isOtherLanguage: isOtherLanguage(text),
  };
};

// Everything found on a label as one list, the worst first.
export const listFindings = ({ additives, warnings, unknownCodes }) => {
  const findings = [
    ...warnings.map(({ word, meaning, status, shared }) => ({
      code: word,
      name: meaning,
      status,
      verdict: status === "haram" ? VERDICTS.haram : shared ? "Not an ingredient" : "Check the source",
    })),
    ...additives.map(({ code, name, note, verdict }) => ({
      code,
      name,
      note,
      status: verdict,
      verdict: VERDICTS[verdict],
    })),
    ...unknownCodes.map((code) => ({ code, name: "Not in our list", status: "unknown", verdict: "Unknown" })),
  ];
  const rank = ({ status }) => (status === "haram" ? 0 : status === "halal" ? 2 : 1);
  return findings.sort((a, b) => rank(a) - rank(b));
};

// The answer for the whole label: [tone, headline].
export const summarise = (findings, result) => {
  if (findings.some(({ status }) => status === "haram")) return ["haram", t("Haram ingredient found")];
  if (findings.some(({ status }) => status !== "halal")) return ["check", t("Check before you eat")];
  // Finding nothing in a language we can't read must never look like a pass.
  if (result?.isOtherLanguage) return ["check", t("We can't read this language")];
  if (findings.length > 0) return ["fine", t("No warnings found")];
  return ["empty", t("We can't tell from this")];
};
