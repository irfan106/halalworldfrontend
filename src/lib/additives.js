// What each E-number is, and how its answer reads.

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
export const byStrictness = (a, b) => STRICTEST_FIRST.indexOf(a.verdict) - STRICTEST_FIRST.indexOf(b.verdict);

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

// "150(a-d)" -> 150, 150a, 150b, 150c, 150d   "450a,b,c" -> 450, 450a, ...
export const expandNumber = (number) => {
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
export const JOB_NAMES = [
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
