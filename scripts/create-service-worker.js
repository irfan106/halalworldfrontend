// Writes build/sw.js: the list of files to keep for use without internet, and
// a copy of every E-number, for a phone that never opened that page online.
const fs = require("fs");
const path = require("path");

// The map and the barcode reader are large and need internet anyway.
const MAX_SIZE = 300 * 1024;
const NAMED = ["/favicon.ico", "/logo-full.svg", "/logo-dark.svg", "/stamp-light.svg", "/logo192.png", "/manifest.json"];

const listFiles = (folder) =>
  fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(folder, entry.name);
    return entry.isDirectory() ? listFiles(file) : [file];
  });

const createServiceWorker = ({ build, api, additiveRows }) => {
  const files = listFiles(path.join(build, "static")).filter((file) => !/\.(map|txt)$/.test(file));
  const toUrl = (file) => `/${path.relative(build, file).split(path.sep).join("/")}`;
  // The chosen language is kept by the page itself, and the admin page needs internet.
  const isExtra = (file) =>
    /[\\/](language-|admin)[^\\/]*$/.test(file) || fs.readFileSync(file, "utf8").includes("identitytoolkit.googleapis.com");
  const needed = files.filter(
    (file) => /\.(js|css)$/.test(file) && !isExtra(file) && (/[\\/]main\.[^\\/]+$/.test(file) || fs.statSync(file).size < MAX_SIZE)
  );
  const missing = NAMED.find((name) => !fs.existsSync(path.join(build, name)));
  if (missing || needed.length === 0) throw new Error(`${missing || "the app's own files"} can't be found in build`);

  fs.mkdirSync(path.join(build, "offline"), { recursive: true });
  fs.writeFileSync(
    path.join(build, "offline", "e-numbers.json"),
    // The shape of an answer from the API, as the app asks for it.
    JSON.stringify({ data: { enumbers: additiveRows } })
  );

  const details = {
    needed: [...needed.map(toUrl), ...NAMED, "/offline/e-numbers.json", "/app-shell"],
    files: files.map(toUrl),
    api,
  };
  const code = fs.readFileSync(path.join(__dirname, "service-worker.js"), "utf8");
  const start = 'const BUILD = { needed: [], files: [], api: "" };';
  if (!code.includes(start)) throw new Error("scripts/service-worker.js has no place for the file list");
  fs.writeFileSync(path.join(build, "sw.js"), code.replace(start, () => `const BUILD = ${JSON.stringify(details)};`));
  const size = needed.reduce((total, file) => total + fs.statSync(file).size, 0);
  console.log(`Kept for use without internet: ${details.needed.length} files, ${Math.round(size / 1024)} KB before compression`);
};

module.exports = { createServiceWorker };
