import { HARMLESS_WORDS, isOtherLanguage, LOCAL_ADDITIVES, SHARED_FACTORY, UNNAMED_EMULSIFIER, UNNAMED_EMULSIFIER_MEANING, WARNING_WORDS } from "./labelWords";
import { t } from "./i18n";

// Finds E-numbers, additive names and a few warning words in label text.

export const VERDICTS = {
  halal: "Halal",
  depends: "Depends on source",
  doubtful: "Doubtful",
  differ: "Scholars differ",
  haram: "Haram",
  unrated: "Not rated",
};

// The short answer to "Is E471 halal?"
export const ANSWERS = {
  halal: "Yes, it's listed as halal.",
  depends: "Often, but it depends on how it was made.",
  doubtful: "Not always. It depends on what it was made from.",
  differ: "Scholars differ. Some allow it and others say it's haram.",
  haram: "No, it's listed as haram.",
  unrated: "We don't know yet. It isn't on the halal lists we checked.",
};

export const NOT_IN_UK =
  "It isn't on the UK's list of approved additives, so you may only see it on older labels or in other countries.";

const tidy = (value) =>
  String(value ?? "").replace(/\s+/g, " ").replace(/porkl/g, "pork").replace(/\bMono-and Di/g, "Mono- and Di").replace(/^Genrally Halal$/, "").replace(/\b(by|p)- (?=\w)/g, "$1-").trim();

// Some records are tagged halal while their note lists cases where they are
// not (for example, an alcohol or pork glycerin carrier). Those are shown as
// "depends" so the condition is not missed.
const getVerdict = (tag, note) => {
  if (tag === "Haram") return "haram";
  if (tag === "Halal") {
    return /haraam|mushbooh|\bif\b/i.test(note) ? "depends" : "halal";
  }
  return "doubtful";
};

// The notes use older spellings, and some repeat the answer before the reason.
const plainWords = (note) =>
  note
    // Thirty colours carry this one, with small differences.
    .replace(
      /^Halal if used as 100% dry colou?r\. (Mushbooh|Doubtful) if used as liquid colou?r, the solvent (other than water )?has to be Halal\.?$/i,
      "Halal as a dry powder. In a liquid colour, what it's dissolved in has to be halal too. The International Islamic Fiqh Academy allows a small amount of alcohol for this."
    )
    .replace(/^Mushbooh,\s*(\w)/, (_, letter) => letter.toUpperCase())
    .replace(/, (Halal|Haraam|Mushbooh) if\b/g, (_, word) => `, ${word.toLowerCase()} if`)
    .replace("Halal if no if it is", "Halal if it is")
    .replace(/\bFiqqah\b/i, "fiqh")
    .replace(/\bharaam\b/g, "haram")
    .replace(/\bHaraam\b/g, "Haram")
    .replace(/\bmushbooh\b/g, "doubtful")
    .replace(/\bMushbooh\b/g, "Doubtful");

// "Emulsifier/ Stabiliser: Prepared from lactic acid" -> what it does, and
// what it is made from.
const splitSource = (source) => {
  const [, job, made] = source.match(/^([^:]{3,40}): (.+)$/) || [];
  if (!job) return { job: "", source };
  const [first, ...rest] = job.split(/\s*\/\s*/);
  return { job: [first, ...rest.map((word) => word.toLowerCase())].join(", "), source: made };
};

export const toAdditive = (raw) => {
  const note = tidy(raw.HalalStatusFirst);
  const number = tidy(raw.Number).replace(/^E/i, "");
  return {
    id: raw._id,
    code: `E${number}`,
    number,
    name: tidy(raw.Name).replace(/\*/g, "").replace(/\s*\(C\.I\.[^)]*\)/g, "").replace(/\s*\/\s*/g, " / "),
    note: note === "Halal" || note === "Halal." ? "" : plainWords(note),
    ...splitSource(tidy(raw.HalalStatusSecond)),
    type: tidy(raw.Type),
    verdict: getVerdict(raw.Tag, note),
  };
};

const STRICTEST_FIRST = ["haram", "differ", "doubtful", "unrated", "depends", "halal"];
const byStrictness = (a, b) => STRICTEST_FIRST.indexOf(a.verdict) - STRICTEST_FIRST.indexOf(b.verdict);

// Many numbers are in the database twice, once with the name and once with the
// note, and a few of those pairs disagree. Join them and keep the stricter
// answer, so nobody reads "halal" when the other half says otherwise.
export const mergeAdditives = (additives) => {
  const byCode = new Map();
  additives.forEach((additive) => {
    const known = byCode.get(additive.code);
    if (!known) {
      byCode.set(additive.code, additive);
      return;
    }
    const joined = { ...known, verdict: [known, additive].sort(byStrictness)[0].verdict };
    ["name", "note", "source", "job", "type"].forEach((key) => {
      joined[key] = known[key] || additive[key];
    });
    byCode.set(additive.code, joined);
  });
  return [...byCode.values()];
};

// E-numbers are handed out in blocks by what the additive does.
export const GROUPS = [
  { key: "colours", label: "Colours", from: 100 },
  { key: "preservatives", label: "Preserva\u00adtives", from: 200 },
  { key: "acids", label: "Acids, antioxidants", from: 300 },
  { key: "thickeners", label: "Thickeners, emulsifiers", from: 400 },
  { key: "salts", label: "Salts, anti-caking", from: 500 },
  { key: "flavour", label: "Flavour enhancers", from: 600 },
  { key: "sweeteners", label: "Sweeteners, coatings", from: 700 },
  { key: "starches", label: "Starches, others", from: 1000 },
];

export const groupOf = ({ number }) =>
  [...GROUPS].reverse().find(({ from }) => parseInt(number, 10) >= from)?.key;

// "E471", "INS 471", "emulsifier 471" and "colour (129)" all name a number.
const NUMBER_PREFIX = /^((e|ins)[\s.-]*|\p{L}[\p{L}\s-]*[\s(]+)(?=\d)/u;

export const searchAdditives = (additives, { query = "", group = "" }) => {
  const text = query.trim().toLowerCase().replace(NUMBER_PREFIX, "").replace(/\)$/, "");
  const isNumber = /^\d/.test(text);
  return additives.filter((additive) => {
    if (group && groupOf(additive) !== group) return false;
    if (!text) return true;
    return isNumber
      ? additive.number.toLowerCase().startsWith(text)
      : [additive.name, additive.type, additive.job].join(" ").toLowerCase().includes(text);
  });
};

// "E150(a-d)" -> "/numbers/e150-a-d"
export const additivePath = ({ code }) =>
  `/numbers/${code.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`;

// The closest numbers that do the same job.
export const similarAdditives = (additives, additive, limit = 8) => {
  const distance = ({ number }) => Math.abs(parseInt(number, 10) - parseInt(additive.number, 10));
  return additives
    .filter((item) => item.code !== additive.code && groupOf(item) === groupOf(additive))
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, limit)
    .sort((a, b) => parseInt(a.number, 10) - parseInt(b.number, 10));
};

// Everyday label names that differ from the names in the database.
const LABEL_NAMES = {
  gelatin: "441",
  gelatine: "441",
  gélatine: "441",
  lécithine: "322",
  lécithines: "322",
  lecithins: "322",
  "mono- et diglycérides": "471",
  "mono et diglycérides": "471",
  glycérine: "422",
  carmins: "120",
  cochenille: "120",
  lecithin: "322",
  "mono- and diglycerides": "471",
  "mono and diglycerides": "471",
  monoglycerides: "471",
  diglycerides: "471",
  glycerin: "422",
  glycerine: "422",
  glycerol: "422",
  msg: "621",
  carmine: "120",
  cochineal: "120",
  "l-cysteine": "920",
  datem: "472",
  stevia: "960",
  "cellulose gum": "466",
  "ammonium bicarbonate": "503",
  "sodium bicarbonate": "500",
  "gum arabic": "414",
  "xanthan gum": "415",
  // Malay and Indonesian
  lesitin: "322",
  gliserin: "422",
  gliserol: "422",
  monogliserida: "471",
  digliserida: "471",
  "mono dan digliserida": "471",
  "mono- dan digliserida": "471",
  "mono dan digliserid": "471",
  karmin: "120",
  kokineal: "120",
  sistein: "920",
  "l-sistein": "920",
  syelek: "904",
  "magnesium stearat": "470b",
  "dinatrium inosinat": "631",
  "dinatrium 5'-inosinat": "631",
  "dinatrium ribonukleotida": "635",
  "dinatrium 5'-ribonukleotida": "635",
  "propilen glikol": "1520",
};

// Gelatine is INS 428 outside Europe, and talc and magnesium silicate share 553.
const SAME_NUMBER = { 428: "441", 553: "553a" };

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isLatin = (text) => /^[ -\u024f]+$/.test(text);

// "150(a-d)" -> 150, 150a, 150b, 150c, 150d   "450a,b,c" -> 450, 450a, ...
const expandNumber = (number) => {
  const [, base, rest] = number.toLowerCase().match(/^(\d+)(.*)$/) || [];
  if (!base) return [];
  const range = rest.match(/([a-z])-([a-z])/);
  let letters = rest.match(/[a-z]/g) || [];
  if (range) {
    letters = [];
    for (let c = range[1].charCodeAt(0); c <= range[2].charCodeAt(0); c += 1) {
      letters.push(String.fromCharCode(c));
    }
  }
  if (letters.length === 1) return [base + letters[0]];
  return [base, ...letters.map((letter) => base + letter)];
};

// "150(a-d)" -> "150", for the names a label can use.
export const plainNumber = ({ number }) => expandNumber(number)[0] || number;

// What labels outside Europe call each job, next to the number.
const JOB_NAMES = [
  [/colouring/i, ["colour", "color"]],
  [/preservative/i, ["preservative"]],
  [/food acid/i, ["food acid", "acidity regulator"]],
  [/emulsifier/i, ["emulsifier"]],
  [/stabiliser/i, ["stabiliser"]],
  [/gum|thicken/i, ["thickener"]],
  [/anticaking/i, ["anticaking agent"]],
  [/mineral salt/i, ["mineral salt"]],
  [/antioxidant/i, ["antioxidant"]],
  [/flavour enhancer/i, ["flavour enhancer"]],
  [/sweetener/i, ["sweetener"]],
  [/humectant/i, ["humectant"]],
  [/glazing/i, ["glazing agent"]],
  [/flour treatment/i, ["flour treatment agent"]],
  [/buffer/i, ["acidity regulator"]],
];

// "Labels can also say INS 471, emulsifier 471 or only 471."
export const describeNames = (additive) => {
  const number = plainNumber(additive);
  const jobs = JOB_NAMES.filter(([pattern]) => pattern.test(additive.job)).flatMap(([, names]) => names);
  const names = [`INS ${number}`, ...new Set(jobs.map((job) => `${job} ${number}`))].slice(0, 4);
  return `Labels can also say ${names.join(", ")} or only ${number}.`;
};

export const buildAdditiveIndex = (additives) => {
  const byNumber = new Map();
  const byName = new Map();
  additives.forEach((additive) => {
    expandNumber(additive.number).forEach((key) => {
      if (!byNumber.has(key)) byNumber.set(key, additive);
    });
    additive.name.split(" / ").forEach((name) => {
      const key = name.toLowerCase().trim();
      if (key.length >= 6 && !byName.has(key)) byName.set(key, additive);
    });
  });
  Object.entries(SAME_NUMBER).forEach(([number, known]) => {
    if (byNumber.has(known) && !byNumber.has(number)) byNumber.set(number, byNumber.get(known));
  });
  Object.entries(LABEL_NAMES).forEach(([name, number]) => {
    if (byNumber.has(number)) byName.set(name, byNumber.get(number));
  });

  const names = [...byName.keys()].sort((a, b) => b.length - a.length);
  const namePattern = names.length
    ? new RegExp(`(^|[^\\p{L}\\d-])(${names.map(escapeRegex).join("|")})(?![\\p{L}\\d-])`, "giu")
    : null;
  return { byNumber, byName, namePattern };
};

export const findByNumber = (index, number) => {
  const key = number.toLowerCase();
  return index.byNumber.get(key) || index.byNumber.get(key.replace(/[a-z]+$/, ""));
};

// Group 1 of every pattern is the character before the match. Lookbehind would
// be simpler, but it breaks the whole app on Safari before 16.4.
const CODE_PATTERN = /(^|[^\p{L}\d])((?:E|INS)[\s-]?(\d{3,4})([a-g])?(?![\p{L}\d])(?:\s?\([ivx]+\))?)/giu;
// "colour 129", "Thickener: 1420"
const JOB_NUMBER_PATTERN = new RegExp(
  `((?:${JOB_NAMES.flatMap(([, names]) => names).join("|")}|preservatives|colou?rs|emulsifiers|stabili[sz]ers?|thickeners|humectants|pengemulsi|penstabil|pemekat|pengental|pewarna|pengawet)[\\s:]+)(\\d{3,4}[a-g]?)(?![\\p{L}\\d%])`,
  "giu"
);
// "(471)", "(322, 476)", "（300、301）": brackets with only numbers in them.
const BRACKETED_NUMBERS = /[(（]((?:\d{3,4}[a-g]?(?:\s?\([ivx]+\))?|[\s,，、;/&+]|and|dan|และ)+)[)）]/gi;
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
