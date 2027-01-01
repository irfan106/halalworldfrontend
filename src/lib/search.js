// Search that forgives spelling. A word that appears nowhere is swapped for the
// closest one that does: "shinjoku" becomes "shinjuku". Listings have mistakes
// of their own ("hirosima"), so a rare word with a much more common neighbour
// is offered that neighbour too.

// Words with several accepted spellings. Both the search and the listings are
// read with the first one.
const SPELLINGS = [
  ["biryani", "biriyani|briyani|biriani|biryanis|beryani"],
  ["kebab", "kebap|kabab|kabob|kebob"],
  ["shawarma", "shwarma|shawerma|shawurma|shavarma"],
  ["masjid", "masjeed|musjid|masjed|mesjid"],
  ["busan", "pusan"],
  ["jeju", "cheju"],
  ["gyeongju", "kyongju|kyungju"],
  ["daegu", "taegu"],
  ["incheon", "inchon"],
  ["shinjuku", "shinjyuku"],
].map(([word, others]) => [new RegExp(`\\b(?:${others})\\b`, "g"), word]);

// Lower case, without accents: "Ōsaka" and "Montréal" match "osaka" and
// "montreal". Only Latin accents are removed, so Japanese and Korean stay whole.
export const normalize = (text) =>
  String(text ?? "")
    .normalize("NFKC")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .toLowerCase();

export const toSearchText = (text) =>
  SPELLINGS.reduce((result, [pattern, word]) => result.replace(pattern, word), normalize(text));

// These say nothing about a place: "best ramen in Tokyo", "near Osaka station".
const FILLERS = new Set(
  "a an and any around at best by cheap city close find for from good in me my near nearby of on station the to top where with".split(" ")
);

export const toWords = (query) => {
  const words = toSearchText(query).split(/[\s,]+/).filter(Boolean);
  const telling = words.filter((word) => !FILLERS.has(word));
  return telling.length > 0 ? telling : words;
};

// How many letters must change, counting two swapped letters as one. Stops as
// soon as it is over the limit.
export const countTypos = (one, other, limit) => {
  if (Math.abs(one.length - other.length) > limit) return limit + 1;
  let older = [];
  let last = Array.from({ length: other.length + 1 }, (_, index) => index);
  for (let i = 1; i <= one.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= other.length; j += 1) {
      const isSame = one[i - 1] === other[j - 1];
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (isSame ? 0 : 1));
      if (i > 1 && j > 1 && one[i - 1] === other[j - 2] && one[i - 2] === other[j - 1]) {
        row[j] = Math.min(row[j], older[j - 2] + 1);
      }
    }
    if (Math.min(...row) > limit) return limit + 1;
    older = last;
    last = row;
  }
  return last[other.length];
};

// Short words are easy to mistake for each other, so they allow less.
const allowedTypos = (word) => {
  if (word.length < 4) return 0;
  return word.length < 7 ? 1 : 2;
};

const WORD = /[a-z]{4,}/g;

const countWords = (texts) => {
  const counts = new Map();
  texts.forEach((text) =>
    new Set(text.match(WORD)).forEach((word) => counts.set(word, (counts.get(word) || 0) + 1))
  );
  return counts;
};

// Counting every word takes a moment, so it is done once for each list.
const known = new WeakMap();
const wordsOf = (texts) => {
  if (!known.has(texts)) known.set(texts, countWords(texts));
  return known.get(texts);
};

const findClosest = (word, counts, minCount = 1) => {
  let best = null;
  counts.forEach((count, candidate) => {
    if (count < minCount || candidate === word) return;
    const limit = best ? best.typos : allowedTypos(word);
    const typos = countTypos(word, candidate, limit);
    if (typos > limit) return;
    const sameStart = candidate[0] === word[0];
    // In four letters, another first letter makes another word.
    if (word.length === 4 && !sameStart) return;
    const isBetter =
      !best ||
      typos < best.typos ||
      (sameStart !== best.sameStart ? sameStart : count > best.count);
    if (isBetter) best = { candidate, typos, sameStart, count };
  });
  return best?.candidate || "";
};

// How much more common a neighbour must be before it is offered.
const MUCH_MORE = 10;

// `texts` are what is searched, from toSearchText. `words` are the ones to look
// for, `corrected` says so when a word had to change, and `common` is the query
// with its rare words swapped for common ones, for when little is found.
export const fixSpelling = (query, texts) => {
  const words = toWords(query);
  const swap = (list, findOther) => {
    const fixed = list.map((word) => (/^[a-z]+$/.test(word) && allowedTypos(word) > 0 && findOther(word)) || word);
    return { fixed, text: fixed.join(" ") === list.join(" ") ? "" : fixed.join(" ") };
  };
  const known = swap(words, (word) => !texts.some((text) => text.includes(word)) && findClosest(word, wordsOf(texts)));
  const common = swap(known.fixed, (word) => {
    const found = texts.filter((text) => text.includes(word)).length;
    return findClosest(word, wordsOf(texts), Math.max(1, found) * MUCH_MORE);
  });
  return { words: known.fixed, corrected: known.text, common: common.text };
};

// What to search for after all, and what to offer when that finds only a little.
const FEW = 3;
export const chooseQuery = (query, texts, count) => {
  if (!query.trim() || texts.length === 0) return { search: query, corrected: "", suggestion: "" };
  const { words, corrected, common } = fixSpelling(query, texts);
  const search = words.join(" ");
  const found = count(search);
  if (!common || found > FEW || count(common) <= found) return { search, corrected, suggestion: "" };
  return found === 0 ? { search: common, corrected: common, suggestion: "" } : { search, corrected, suggestion: common };
};
