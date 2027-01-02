// Finds which files of the build a page needs, so its HTML can name them and
// the browser asks for them straight away. Without that it first has to run the
// main file to find out.
const fs = require("fs");
const path = require("path");

const createPageFiles = (build) => {
  const list = (folder) => fs.readdirSync(path.join(build, "static", folder)).map((name) => `/static/${folder}/${name}`);
  const [scripts, styles, media] = ["js", "css", "media"].map(list);
  const main = scripts.find((file) => /\/main\.[^.]+\.js$/.test(file));
  const code = fs.readFileSync(path.join(build, main), "utf8");

  const filesOf = (page) => {
    const name = `page-${page}`;
    const [, id] = code.match(new RegExp(`(\\d+):"${name}"`)) || [];
    // The page's own part and the parts it shares: Promise.all([n.e(1),n.e(2)])
    const groups = code.match(/Promise\.all\(\[(?:\w\.e\(\d+\),?)+\]\)/g) || [];
    const group = groups.find((text) => text.includes(`.e(${id})`)) || `.e(${id})`;
    const names = [...group.matchAll(/\.e\((\d+)\)/g)].map(([, part]) => (part === id ? name : part));
    const find = (files) => names.map((part) => files.find((file) => file.split("/").pop().startsWith(`${part}.`))).filter(Boolean);
    const found = { scripts: find(scripts), styles: find(styles) };
    if (!id || found.scripts.length !== names.length) throw new Error(`The files of the page "${page}" can't be found in the build. See scripts/page-files.js.`);
    return found;
  };

  const kept = new Map();
  const fonts = ["text", "display"].map((name) => media.find((file) => file.includes(`/wix-madefor-${name}-latin-wght-normal.`)));
  if (fonts.some((file) => !file)) throw new Error("The fonts can't be found in the build. See src/fonts.css.");
  return {
    fonts,
    pageFiles: (page) => {
      if (!kept.has(page)) kept.set(page, filesOf(page));
      return kept.get(page);
    },
  };
};

module.exports = { createPageFiles };
