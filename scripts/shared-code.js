// Lets the build script use the site's own code in src/lib and src/data, which
// is written as ES modules. Babel comes with react-scripts.
const fs = require("fs");
const { transformSync } = require("@babel/core");

const SRC = require("path").join(__dirname, "..", "src");
const loadScript = require.extensions[".js"];
// language-pages.js loads the same files again for each language.
const compiled = new Map();

require.extensions[".js"] = (module, filename) => {
  if (!filename.startsWith(SRC)) return loadScript(module, filename);
  if (!compiled.has(filename)) {
    const { code } = transformSync(fs.readFileSync(filename, "utf8"), {
      filename,
      babelrc: false,
      configFile: false,
      plugins: ["@babel/plugin-transform-modules-commonjs"],
    });
    compiled.set(filename, code);
  }
  return module._compile(compiled.get(filename), filename);
};
