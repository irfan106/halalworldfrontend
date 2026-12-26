// Runs after "npm run build". Apps like WhatsApp read a page's title and photo
// from its HTML without running JavaScript, so every place, guide and list
// gets its own small copy of index.html with the right details filled in.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const prefectures = require("../src/data/prefectures.json");

const BUILD = path.join(__dirname, "..", "build");
const SITE = (process.env.SITE_URL || "https://halal-world-dc9dd.web.app").replace(/\/$/, "");
const API =
  process.env.PREVIEW_API_URL ||
  "https://us-central1-halal-world-dc9dd.cloudfunctions.net/api/api-graph";
const COUNTRIES = { jp: "Japan", sk: "South Korea", cand: "Canada" };
const DEAD_IMAGES = /static\.halalfoodinjapan\.com/;

const escape = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The home page's own title and preview tags come out before new ones go in.
const template = fs
  .readFileSync(path.join(BUILD, "index.html"), "utf8")
  .replace(/<title>[^<]*<\/title>/, "")
  .replace(/<meta (name="(description|twitter:card)"|property="og:[a-z_]+")[^>]*>/g, "");

const writePage = (route, { title, description, image }) => {
  const url = SITE + route;
  const photo = image || `${SITE}/preview.png`;
  const tags = [
    `<title>${escape(title)} | Halal World</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<link rel="canonical" href="${escape(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Halal World" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${escape(url)}" />`,
    `<meta property="og:image" content="${escape(photo)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("");
  const file = path.resolve(BUILD, `${route.slice(1)}.html`);
  if (!file.startsWith(path.resolve(BUILD) + path.sep)) throw new Error(`Unsafe path: ${route}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // A function, so "$" in a place name isn't read as a replacement pattern.
  fs.writeFileSync(file, template.replace("</head>", () => `${tags}</head>`));
};

const loadPlaces = async (type, country) => {
  const facts = type === "restaurants" ? "halalCertification pork alcohol imgUrl" : "";
  const query = `{ places: ${type}(country: "${country}", limit: 10000, offset: 0) { _id name prefecture location ${facts} } }`;
  const response = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(60000),
  });
  const { data } = await response.json();
  if (!data?.places) throw new Error(`no ${type} for ${country}`);
  // Ids become file names, so skip any that could point outside the build.
  return data.places.filter((place) => place && /^[\w-]+$/.test(place._id));
};

// The same rule as toArea in src/lib/places.js: trust the address when it names
// one other prefecture.
const PREFECTURE = new RegExp(`\\b(${prefectures.join("|")})\\b`, "g");
const toArea = ({ prefecture, location }, country) => {
  const named = new Set(country === "jp" ? (location || "").match(PREFECTURE) : []);
  return named.size === 1 && !named.has(prefecture) ? [...named][0] : prefecture;
};

const describe = (type, place, country) => {
  const where = [toArea(place, country), COUNTRIES[country]].filter(Boolean).join(", ");
  if (type === "mosques") return `Place to pray in ${where}. See directions and halal food nearby.`;
  const facts = [
    place.halalCertification === "Yes" && "Halal certified",
    place.pork === "No" && "No pork",
    place.pork === "Yes" && "Serves pork",
    place.alcohol === "No" && "No alcohol",
    place.alcohol === "Yes" && "Serves alcohol",
  ].filter(Boolean);
  return `${facts.length > 0 ? `${facts.join(", ")}. ` : ""}Restaurant in ${where}.`;
};

// The guides are an ES module, so read the list out of the source.
const loadGuides = () => {
  const source = fs.readFileSync(path.join(__dirname, "../src/data/guides.js"), "utf8");
  return vm.runInNewContext(`${source.replace("export const GUIDES", "GUIDES")}; GUIDES`);
};

const main = async () => {
  let count = 0;
  const add = (route, details) => {
    writePage(route, details);
    count += 1;
  };

  loadGuides().forEach(({ id, title, summary }) =>
    add(`/trip/guides/${id}`, { title, description: `${summary} With halal food and places to pray along the way.`, image: `${SITE}/previews/${id}.png` })
  );
  add("/trip/route", { title: "Halal food along your route", description: "See where to eat and pray at each main stop between two cities." });
  add("/trip/ramadan", { title: "Ramadan times", description: "Suhoor and iftar times for cities in Japan, South Korea and Canada." });
  add("/trip/airports", { title: "Airport prayer rooms and halal food", description: "Which terminal, which floor, and what to eat before you fly." });
  add("/trip/convenience-stores", { title: "Convenience store guide", description: "What to look for on food labels in Japan and South Korea." });
  add("/numbers", { title: "Ingredient checker", description: "Paste a food label to see which additives are halal, doubtful or haram." });

  for (const [country, name] of Object.entries(COUNTRIES)) {
    add(`/shops/${country}`, { title: `Halal shops in ${name}`, description: `Groceries and butchers selling halal food in ${name}.` });
    for (const type of ["restaurants", "mosques"]) {
      const title = type === "restaurants" ? `Halal restaurants in ${name}` : `Mosques and prayer rooms in ${name}`;
      add(`/${type}/${country}`, { title, description: `${title}, with filters, maps and directions.` });
      try {
        const places = await loadPlaces(type, country);
        places.forEach((place) =>
          add(`/${type}/${country}/${place._id}`, {
            title: place.name.trim(),
            description: describe(type, place, country),
            image: /^https:\/\//.test(place.imgUrl || "") && !DEAD_IMAGES.test(place.imgUrl) ? place.imgUrl : "",
          })
        );
      } catch (error) {
        // The site still works without them, so a slow API doesn't stop a build.
        console.warn(`Skipped link previews for ${type} in ${name}: ${error.message}`);
      }
    }
  }
  console.log(`Created ${count} link previews for ${SITE}`);
};

main();
