// Runs after "npm run build". Search engines and apps like WhatsApp read a page
// before (or without) running JavaScript, so every page gets its own HTML file
// with its title, picture and main text. It also writes sitemap.xml, the list of
// pages for search engines, and 404.html for addresses that don't exist.
require("./shared-code");
const fs = require("fs");
const path = require("path");
const { areaName, listPath } = require("../src/lib/areas");
const { mergeAdditives, toAdditive, VERDICTS } = require("../src/lib/additives");
const { COUNTRIES } = require("../src/lib/countries");
const { EMAIL } = require("../src/lib/message");
const {
  describeList, describePlaceKind, fullTitle, listTitle, PAGES, placeIn, placeTitle, SITE: MAIN_SITE,
} = require("../src/lib/pageMeta");
const { countAreas, describeFact, FACTS, filterPlaces, placePath, toPlace } = require("../src/lib/places");
const { DAY_NAMES, describeDay } = require("../src/lib/hours");
const { addExtras } = require("../src/lib/placeExtras");
const { countProvinces, provinceOf } = require("../src/lib/shops");
const { toStructuredData } = require("../src/lib/structuredData");
const { AIRPORTS } = require("../src/data/airports");
const { CITIES } = require("../src/data/cities");
const { GUIDES } = require("../src/data/guides");
const extras = require("../src/data/places-extra.json");
const shops = require("../src/data/shops.json");
const { STORE_WORDS } = require("../src/data/storeWords");

const BUILD = path.join(__dirname, "..", "build");
const SITE = (process.env.SITE_URL || MAIN_SITE).replace(/\/$/, "");
const API =
  process.env.PREVIEW_API_URL ||
  "https://us-central1-halal-world-dc9dd.cloudfunctions.net/api/api-graph";
const ATTEMPTS = 3;
// A page with one or two places says too little to be a search result.
const MIN_PLACES = 3;
const FIRST_PLACES = 24;

const escape = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const capital = (text) => text[0].toUpperCase() + text.slice(1);

// Small pieces of HTML. Each one escapes its own text.
const h2 = (text) => `<h2>${escape(text)}</h2>`;
const p = (text) => (text ? `<p>${escape(text)}</p>` : "");
const a = (to, text) => `<a href="${escape(to)}">${escape(text)}</a>`;
const ul = (items) => (items.length > 0 ? `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>` : "");

// The home page's own title and preview tags come out before new ones go in.
const template = fs
  .readFileSync(path.join(BUILD, "index.html"), "utf8")
  .replace(/<title>[^<]*<\/title>/, "")
  .replace(/<meta (name="(description|twitter:card)"|property="og:[a-z_]+")[^>]*>/g, "");
if (!template.includes('<div id="root"></div>')) throw new Error("build/index.html isn't a fresh build. Run npm run build.");

// The same bar as the app's, so it doesn't move when the app takes over.
const HEADER =
  '<header class="site-header"><div class="wrap site-header__bar"><a class="site-logo" href="/"><img src="/logo-full.svg" alt="Halal World" /></a></div></header>';

const written = new Set();
const sitemap = [];

const writePage = (route, { title, description, image, heading, body = "", data, canonical = route, noIndex = false }) => {
  const url = SITE + canonical;
  const name = fullTitle(route === "/" ? "" : title);
  const tags = [
    `<title>${escape(name)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    noIndex ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${escape(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Halal World" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${escape(url)}" />`,
    `<meta property="og:image" content="${escape(image || `${SITE}/preview.png`)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    // "<" is written as a code, so no text can end the script early.
    data ? `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>` : "",
  ].join("");
  // The app replaces this as soon as it starts.
  const content = `${HEADER}<main class="wrap plain-page"><h1>${escape(heading || title)}</h1>${body || p(description)}</main>`;
  const file = path.resolve(BUILD, route === "/" ? "index.html" : `${route.slice(1)}.html`);
  if (!file.startsWith(path.resolve(BUILD) + path.sep)) throw new Error(`Unsafe path: ${route}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // Functions, so "$" in a place name isn't read as a replacement pattern.
  fs.writeFileSync(
    file,
    template
      .replace("</head>", () => `${tags}</head>`)
      .replace('<div id="root"></div>', () => `<div id="root">${content}</div>`)
  );
  written.add(route);
  if (!noIndex && canonical === route) sitemap.push(url);
};

const query = async (text) => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text }),
        signal: AbortSignal.timeout(60000),
      });
      const { data, errors } = await response.json();
      const rows = Object.values(data || {})[0];
      if (!rows?.length) throw new Error(errors?.[0]?.message || "the API sent an empty list");
      return rows.filter(Boolean);
    } catch (error) {
      if (attempt === ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
    }
  }
};

const FIELDS = {
  restaurants:
    "description access halalCertification pork alcohol prayerRoom muslimMenu officialPage imgUrl totalSeats",
  mosques: "contact officialPageLink",
};

const loadPlaces = async (type, country) => {
  const rows = await query(
    `{ places: ${type}(country: "${country}", limit: 10000, offset: 0) { _id name prefecture location ${FIELDS[type]} } }`
  );
  // Ids become file names, so skip any that could point outside the build.
  return rows.filter(({ _id }) => /^[\w-]+$/.test(_id)).map((row) => addExtras(toPlace(row, type, country), extras));
};

const statedFacts = (place) =>
  place.type === "restaurants"
    ? FACTS.filter(({ key }) => place.facts[key] !== "unknown").map((fact) => describeFact(place, fact)[0])
    : [];

const shorten = (text, length) => (text.length <= length ? text : `${text.slice(0, length).replace(/\s+\S*$/, "")}…`);

const describePlace = (place) => {
  const facts = statedFacts(place).filter((fact) => fact !== "Halal certified");
  const start = `${capital(describePlaceKind(place))} in ${placeIn(place.country, place.area)}.`;
  const middle = facts.length > 0 ? ` ${capital(facts.join(", ").toLowerCase().replace("muslim", "Muslim"))}.` : "";
  return `${start}${middle} ${shorten(place.description, 90) || "See the address, directions and what's nearby."}`;
};

const placeItem = (place) => {
  const details = place.type === "restaurants" ? statedFacts(place).join(", ") : capital(describePlaceKind(place));
  return `${a(placePath(place), place.name)}${details ? `. ${escape(details)}` : ""}`;
};

const writePlace = (place) => {
  const { type, country, area } = place;
  writePage(placePath(place), {
    title: placeTitle(place),
    heading: place.name,
    description: describePlace(place),
    image: /^https:\/\//.test(place.image) ? place.image : "",
    data: toStructuredData(place, SITE),
    body: [
      p(`${capital(describePlaceKind(place))} in ${placeIn(country, area)}`),
      p(place.description),
      ul(statedFacts(place).map(escape)),
      p(place.address && `Address: ${place.address}`),
      p(place.station && `Getting there: ${place.station}`),
      p(place.phone && `Phone: ${place.phone}`),
      place.hours
        ? h2("Opening hours") + ul(DAY_NAMES.map((day, index) => escape(`${day}: ${describeDay(place.hours[index])}`)))
        : "",
      ul([
        ...(area ? [a(listPath(type, country, area), listTitle(type, country, area))] : []),
        a(listPath(type, country), listTitle(type, country)),
      ]),
    ].join(""),
  });
};

const writeLists = (type, country, places) => {
  const sorted = filterPlaces(places, { sort: type === "restaurants" ? "halal" : "mosque" });
  const areas = countAreas(places);
  const other = type === "restaurants" ? "mosques" : "restaurants";
  const title = listTitle(type, country);
  const description = describeList(type, country, "", places);
  writePage(listPath(type, country), {
    title,
    description,
    body: [
      p(description),
      h2(`By ${COUNTRIES[country].areaLabel.toLowerCase()}`),
      ul(areas.map(([area, count]) => `${a(listPath(type, country, area), areaName(area))} (${count})`)),
      ul(sorted.slice(0, FIRST_PLACES).map(placeItem)),
      ul([a(listPath(other, country), listTitle(other, country)), a(`/shops/${country}`, listTitle("shops", country))]),
    ].join(""),
  });

  areas.forEach(([area, count]) => {
    const route = listPath(type, country, area);
    if (route.includes("?")) {
      console.warn(`"${area}" isn't in src/lib/areas.js, so it has no page of its own`);
      return;
    }
    const here = sorted.filter((place) => place.area === area);
    const text = describeList(type, country, area, here);
    writePage(route, {
      title: listTitle(type, country, area),
      description: text,
      noIndex: count < MIN_PLACES,
      body: [p(text), ul(here.map(placeItem)), ul([a(listPath(type, country), title)])].join(""),
    });
  });
};

const writeShops = (country) => {
  const here = shops.filter((shop) => shop.country === country);
  const title = listTitle("shops", country);
  const description = `${here.length} butchers, groceries and other shops selling halal food in ${COUNTRIES[country].name}, with directions.`;
  writePage(`/shops/${country}`, {
    title,
    description,
    body: [
      p(description),
      ...countProvinces(here).map(
        ([province]) =>
          h2(province) +
          ul(here.filter((shop) => provinceOf(shop) === province).map(({ name, kind, area }) => escape(`${name}, ${kind}, ${area}`)))
      ),
    ].join(""),
  });
};

const SECURITY = { before: "Before security. ", after: "After security. " };
const airportText = ({ name, code, rooms, note }) =>
  h2(`${name} Airport (${code})`) +
  ul(
    rooms.flatMap(([terminal, , spots]) =>
      spots.map(({ where, security }) => escape(`${terminal}: ${SECURITY[security] || ""}${where}`))
    )
  ) +
  p(note);

const storeText = ({ name, avoid, check, ask }) =>
  h2(name) +
  [["Avoid", avoid], ["Check", check], ["Ask the shop", ask]]
    .map(([heading, words]) => `<h3>${heading}</h3>${ul(words.map(([word, meaning]) => escape(`${word.replace("|", "")}: ${meaning}`)))}`)
    .join("");

const additiveText = ({ code, name, verdict, note }) =>
  escape(`${code}${name ? ` ${name}` : ""}: ${VERDICTS[verdict]}${note ? `. ${note}` : ""}`);

const writeFixedPages = (additives) => {
  const countries = Object.keys(COUNTRIES);
  const lists = ["restaurants", "mosques", "shops"].flatMap((type) =>
    countries.map((country) => a(`/${type}/${country}`, listTitle(type, country)))
  );
  const pages = (routes) => routes.map((route) => a(route, PAGES[route].title));
  const guides = GUIDES.map(({ id, title }) => a(`/trip/guides/${id}`, title));
  const cities = [...new Set(CITIES.map(({ area, country }) => listPath("restaurants", country, area)))]
    .filter((route) => written.has(route))
    .map((route) => {
      const { area, country } = CITIES.find((city) => listPath("restaurants", city.country, city.area) === route);
      return a(route, listTitle("restaurants", country, area));
    });
  const tripPages = ["/trip/route", "/trip/ramadan", "/trip/airports", "/trip/convenience-stores"];

  const bodies = {
    "/": p(PAGES["/"].description) + ul([...lists, ...cities]) + ul([...pages(["/numbers", "/trip", ...tripPages, "/about", "/contact"]), ...guides]),
    "/trip": p(PAGES["/trip"].description) + ul([...pages(tripPages), ...guides]),
    "/trip/ramadan": p(PAGES["/trip/ramadan"].description) + ul(CITIES.map(({ name, country }) => escape(`${name}, ${COUNTRIES[country].name}`))),
    "/trip/airports": p(PAGES["/trip/airports"].description) + AIRPORTS.map(airportText).join(""),
    "/trip/convenience-stores": p(PAGES["/trip/convenience-stores"].description) + Object.values(STORE_WORDS).map(storeText).join(""),
    "/numbers": p(PAGES["/numbers"].description) + ul(additives.map(additiveText)),
    "/contact": p(PAGES["/contact"].description) + p(`Email: ${EMAIL}`),
  };
  Object.entries(PAGES).forEach(([route, { title, description, isPrivate }]) =>
    writePage(route, {
      title,
      description,
      noIndex: isPrivate,
      heading: route === "/" ? "Halal food and a place to pray, wherever you land" : title,
      body: bodies[route],
    })
  );

  GUIDES.forEach(({ id, title, summary, sights }) =>
    writePage(`/trip/guides/${id}`, {
      title,
      description: `${summary} With halal food and places to pray along the way.`,
      image: `${SITE}/previews/${id}.png`,
      body: p(summary) + sights.map(({ name, note }) => h2(name) + p(note)).join(""),
    })
  );

  // These open the country viewed last, or Japan the first time.
  ["restaurants", "mosques", "shops"].forEach((type) =>
    writePage(`/${type}`, {
      title: listTitle(type, "jp"),
      description: listTitle(type, "jp"),
      canonical: `/${type}/jp`,
      body: ul(countries.map((country) => a(`/${type}/${country}`, listTitle(type, country)))),
    })
  );

  writePage("/404", {
    title: "Page not found",
    heading: "This page doesn't exist",
    description: "The link may be old or mistyped.",
    noIndex: true,
    body: p("The link may be old or mistyped.") + ul([a("/", "Go to the home page")]),
  });
};

const main = async () => {
  const lists = ["restaurants", "mosques"].flatMap((type) => Object.keys(COUNTRIES).map((country) => ({ type, country })));
  // Load everything before writing. A build without these pages would tell
  // search engines that they are gone, so it stops here if the API is down.
  const [additiveRows, ...placeLists] = await Promise.all([
    query("{ enumbers { _id Number Name HalalStatusFirst HalalStatusSecond Tag Type } }"),
    ...lists.map(({ type, country }) => loadPlaces(type, country)),
  ]);
  const additives = mergeAdditives(additiveRows.map(toAdditive)).sort((x, y) => parseInt(x.number, 10) - parseInt(y.number, 10));

  lists.forEach(({ type, country }, index) => {
    writeLists(type, country, placeLists[index]);
    placeLists[index].forEach(writePlace);
  });
  Object.keys(COUNTRIES).forEach(writeShops);
  writeFixedPages(additives);

  fs.writeFileSync(
    path.join(BUILD, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap
      .map((url) => `<url><loc>${escape(url)}</loc></url>`)
      .join("\n")}\n</urlset>\n`
  );
  console.log(`Created ${written.size} pages for ${SITE}, ${sitemap.length} of them in sitemap.xml`);
};

main().catch((error) => {
  console.error(`The pages weren't created: ${error.message}. Don't deploy this build. Try npm run build again.`);
  process.exit(1);
});
