// Lets the build script use the site's own code in src/lib and src/data, which
// is written as ES modules. Babel comes with react-scripts.
const fs = require("fs");
const { transformSync } = require("@babel/core");

const SRC = require("path").join(__dirname, "..", "src");
const loadScript = require.extensions[".js"];

require.extensions[".js"] = (module, filename) => {
  if (!filename.startsWith(SRC)) return loadScript(module, filename);
  const { code } = transformSync(fs.readFileSync(filename, "utf8"), {
    filename,
    babelrc: false,
    configFile: false,
    plugins: ["@babel/plugin-transform-modules-commonjs"],
  });
  return module._compile(code, filename);
};
