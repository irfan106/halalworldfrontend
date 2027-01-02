// Browsers run only the scripts that firebase.json allows. The two small ones
// inside public/index.html are allowed by their fingerprint, which changes with
// every letter. Without this check the site would break after a small edit.
const { createHash } = require("crypto");
const { hosting } = require("../firebase.json");

const checkSecurity = (html) => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, code]) => code);
  const needed = scripts.map((code) => `'sha256-${createHash("sha256").update(code).digest("base64")}'`);
  const policies = hosting.headers.flatMap(({ headers }) => headers).filter(({ key }) => key === "Content-Security-Policy");
  const isRight = ({ value }) => {
    const allowed = value.match(/'sha256-[^']+'/g) || [];
    return allowed.length === needed.length && needed.every((hash) => allowed.includes(hash));
  };
  if (policies.length === 0 || !policies.every(isRight)) {
    throw new Error(`The scripts in public/index.html changed. In firebase.json, replace the 'sha256-...' parts of every Content-Security-Policy with: ${needed.join(" ")}`);
  }
};

module.exports = { checkSecurity };
