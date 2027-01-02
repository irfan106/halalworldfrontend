// Every sentence the site shows through t() and tx(), for checking that each
// language has them all. Used by the test and nowhere on the site.
const fs = require("fs");
const path = require("path");

const SOURCE = path.join(__dirname, "..");
const CALL = /\btx?\(\s*("(?:[^"\\]|\\.)*")/g;
// A choice between two sentences inside one call.
const CHOICE = /\bt\(\s*[^"`()]*\?\s*("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*")/g;

const listFiles = (folder) =>
  fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) return ["locales", "admin"].includes(entry.name) ? [] : listFiles(file);
    return /(?<!\.test)\.jsx?$/.test(entry.name) ? [file] : [];
  });

const inCode = listFiles(SOURCE).flatMap((file) => {
  const text = fs.readFileSync(file, "utf8").replace(/^\s*\/\/.*$/gm, "");
  return [...[...text.matchAll(CALL)].map((match) => match[1]), ...[...text.matchAll(CHOICE)].flatMap((match) => [match[1], match[2]])].map(
    (sentence) => JSON.parse(sentence)
  );
});

// Words that reach t() through a variable.
const fromData = () => {
  const { FOODS } = require("../lib/food");
  const { SHOP_TYPES } = require("../lib/shops");
  const { PRAYER_KINDS } = require("../lib/prayerPlaces");
  const { VERDICTS } = require("../lib/additives");
  const { DAY_NAMES } = require("../lib/hours");
  const { QUESTIONS } = require("../data/questions");
  const { EXAMPLE_LABELS } = require("../data/exampleLabels");
  const { describeBearing } = require("../lib/qibla");
  return [
    ...FOODS.flatMap(({ label, words }) => [label, ...words.map(([, name]) => name)]),
    ...SHOP_TYPES.flatMap(({ kinds }) => kinds),
    ...PRAYER_KINDS.filter(({ key }) => key !== "other").map(({ one }) => one[0].toUpperCase() + one.slice(1)),
    ...Object.values(VERDICTS).map((verdict) => verdict.label || verdict),
    ...DAY_NAMES,
    ...Object.values(QUESTIONS).map(({ language }) => language),
    ...EXAMPLE_LABELS.map(([name]) => name),
    ...Array.from({ length: 16 }, (_, sixteenth) => describeBearing(sixteenth * 22.5)),
    "{name} at {time}", "{name} tomorrow at {time}",
    "Eat", "Pray", "Shop", "Places to pray",
    "{count} restaurants", "{count} places to pray", "1 restaurant", "1 place to pray",
    "Restaurants closest to {name}", "Places to pray closest to {name}", "Halal shops closest to {name}",
    "More restaurants", "More places to pray", "More halal shops",
    "our own check",
    "OpenStreetMap says all its food is halal. Ask who certified it.",
    "It has halal in its name, and OpenStreetMap doesn't say more. Ask before you order.",
    "OpenStreetMap says it has halal food, but not which dishes. Ask before you order.",
  ];
};

// Prefectures, provinces and towns with a page of their own. Malay and
// Indonesian write them as English does.
const listPlaceNames = () => {
  const { areaName, AREAS } = require("../lib/areas");
  const { TOWNS } = require("../data/towns");
  return [...new Set([...Object.values(AREAS).flat(), ...Object.values(TOWNS).flat().map(({ name }) => name)].map(areaName))].sort();
};

module.exports = () => [...new Set([...inCode, ...fromData()])].sort();
module.exports.listPlaceNames = listPlaceNames;
