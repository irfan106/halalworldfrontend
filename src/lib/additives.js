// Finds E-numbers, additive names and a few warning words in label text.

export const VERDICTS = {
  halal: "Halal",
  depends: "Depends on source",
  doubtful: "Doubtful",
  haram: "Haram",
};

const tidy = (value) =>
  String(value ?? "").replace(/\s+/g, " ").replace(/porkl/g, "pork").trim();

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

export const toAdditive = (raw) => {
  const note = tidy(raw.HalalStatusFirst);
  const number = tidy(raw.Number).replace(/^E/i, "");
  return {
    id: raw._id,
    code: `E${number}`,
    number,
    name: tidy(raw.Name).replace(/\*/g, "").replace(/\s*\(C\.I\.[^)]*\)/g, "").replace(/\s*\/\s*/g, " / "),
    note: note === "Halal" || note === "Halal." ? "" : note,
    source: tidy(raw.HalalStatusSecond),
    type: tidy(raw.Type),
    verdict: getVerdict(raw.Tag, note),
  };
};

// Everyday label names that differ from the names in the database.
const LABEL_NAMES = {
  gelatin: "441",
  gelatine: "441",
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
};

// Not additives, but words a halal shopper needs to notice, including how they
// appear on Japanese and Korean packaging.
const WARNING_WORDS = [
  ["pork", "Pork"], ["lard", "Lard (pork fat)"], ["bacon", "Bacon"], ["ham", "Ham"],
  ["wine", "Wine"], ["beer", "Beer"], ["rum", "Rum"], ["brandy", "Brandy"],
  ["alcohol", "Alcohol"], ["mirin", "Mirin (rice wine)"], ["sake", "Sake (rice wine)"],
  ["豚肉", "Pork"], ["豚脂", "Lard (pork fat)"], ["豚", "Pork"], ["ポーク", "Pork"],
  ["ラード", "Lard (pork fat)"], ["ベーコン", "Bacon"], ["ゼラチン", "Gelatin, source not given"],
  ["みりん", "Mirin (rice wine)"], ["日本酒", "Sake (rice wine)"], ["料理酒", "Cooking alcohol"],
  ["洋酒", "Liquor"], ["アルコール", "Alcohol"], ["酒精", "Alcohol"],
  ["乳化剤", "Emulsifier, source not given"], ["ショートニング", "Shortening, source not given"],
  ["돼지고기", "Pork"], ["돼지", "Pork"], ["돈육", "Pork"], ["돈지", "Lard (pork fat)"],
  ["라드", "Lard (pork fat)"], ["베이컨", "Bacon"], ["젤라틴", "Gelatin, source not given"],
  ["주정", "Alcohol"], ["미림", "Mirin (rice wine)"], ["맛술", "Cooking alcohol"],
  ["유화제", "Emulsifier, source not given"], ["쇼트닝", "Shortening, source not given"],
];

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
const BARE_NUMBER_PATTERN = /(\()(\d{3,4}[a-g]?)(?=\))/gi;

const latinWarnings = WARNING_WORDS.filter(([word]) => isLatin(word));
const otherWarnings = WARNING_WORDS.filter(([word]) => !isLatin(word))
  .sort(([a], [b]) => b.length - a.length);
const LATIN_WARNING_PATTERN = new RegExp(
  `(^|[^\\p{L}])(${latinWarnings.map(([w]) => w).join("|")})(?![\\p{L}])`,
  "giu"
);
// Japanese and Korean do not separate words with spaces, so match anywhere.
const OTHER_WARNING_PATTERN = new RegExp(
  `()(${otherWarnings.map(([w]) => w).join("|")})`,
  "gu"
);
const WARNING_MEANING = new Map(WARNING_WORDS);

// Pork is never halal. Alcohol and unnamed sources need a closer look.
const getWarningStatus = (meaning) =>
  /^(pork|lard|bacon|ham)\b/i.test(meaning) ? "haram" : "warning";

export const scanLabel = (text, index) => {
  const hits = [];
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
  for (const match of text.matchAll(BARE_NUMBER_PATTERN)) {
    const additive = findByNumber(index, match[2]);
    if (additive) add(match, { additive });
  }
  if (index.namePattern) {
    for (const match of text.matchAll(index.namePattern)) {
      add(match, { additive: index.byName.get(match[2].toLowerCase()) });
    }
  }
  [LATIN_WARNING_PATTERN, OTHER_WARNING_PATTERN].forEach((pattern) => {
    for (const match of text.matchAll(pattern)) {
      add(match, { warning: WARNING_MEANING.get(match[2].toLowerCase()) });
    }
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
    if (hit.start > position) segments.push({ text: text.slice(position, hit.start) });
    const word = text.slice(hit.start, hit.end);
    segments.push({
      text: word,
      status: hit.additive
        ? hit.additive.verdict
        : hit.warning
        ? getWarningStatus(hit.warning)
        : "unknown",
    });
    if (hit.additive) additives.set(hit.additive.id, hit.additive);
    else if (hit.warning) {
      warnings.set(word.toLowerCase(), {
        word,
        meaning: hit.warning,
        status: getWarningStatus(hit.warning),
      });
    } else unknownCodes.add(hit.unknownCode);
    position = hit.end;
  });
  if (position < text.length) segments.push({ text: text.slice(position) });

  const order = ["haram", "doubtful", "depends", "halal"];
  return {
    segments,
    additives: [...additives.values()].sort(
      (a, b) => order.indexOf(a.verdict) - order.indexOf(b.verdict)
    ),
    warnings: [...warnings.values()].sort((a, b) => a.status.localeCompare(b.status)),
    unknownCodes: [...unknownCodes],
  };
};
