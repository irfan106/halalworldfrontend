// Runs after "npm run build". Search engines and apps like WhatsApp read a page
// before (or without) running JavaScript, so every page gets its own HTML file
// with its title, picture and main text. It also writes sitemap.xml, the list of
// pages for search engines, and 404.html for addresses that don't exist.
require("./shared-code");
const fs = require("fs");
const path = require("path");
const { airportFood } = require("../src/lib/airportFood");
const { areaName, isInArea, listPath } = require("../src/lib/areas");
const { additivePath, ANSWERS, describeNames, NOT_IN_UK, plainNumber, similarAdditives, VERDICTS } = require("../src/lib/additives");
const { listAdditives } = require("../src/lib/additiveList");
const { COUNTRIES } = require("../src/lib/countries");
const { EMAIL } = require("../src/lib/message");
const {
  additiveTitle, airportTitle, describeBranch, describeList, describePlaceKind, fullTitle, listTitle, needsBranchText,
  PAGES, placeIn, placeTitle, SITE: MAIN_SITE,
} = require("../src/lib/pageMeta");
const { countAreas, countTowns, describeFact, FACTS, filterPlaces, placePath, shortAddress, toPlace } = require("../src/lib/places");
const { PAGE_DATA_ID } = require("../src/lib/pageData");
const { DAY_NAMES, describeDay } = require("../src/lib/hours");
const { INDEX_FILE, toIndexRow } = require("../src/lib/placeIndex");
const { addExtras, copyOf, fromOpenStreetMap, isFromMap, tidyPlaces } = require("../src/lib/placeExtras");
const { countProvinces, provinceOf } = require("../src/lib/shops");
const { describeBearing, qiblaBearing } = require("../src/lib/qibla");
const { toStructuredData } = require("../src/lib/structuredData");
const { airportPath, AIRPORTS } = require("../src/data/airports");
const { CITIES } = require("../src/data/cities");
const { GUIDES } = require("../src/data/guides");
const extras = require("../src/data/places-extra.json");
const morePlaces = {
  jp: require("../src/data/places-japan.json"),
  sk: require("../src/data/places-korea.json"),
  cand: require("../src/data/places-canada.json"),
};
const { applyUpdates, NO_UPDATES } = require("../src/lib/updates");
const { createServiceWorker } = require("./create-service-worker");
const shops = require("../src/data/shops.json");
const { STORE_WORDS } = require("../src/data/storeWords");
const { SWAPS } = require("../src/data/swaps");
const { QUESTIONS } = require("../src/data/questions");
const { OFFLINE, PHONE_STEPS } = require("../src/data/phoneApp");
const { RULE_TITLES, SCHOOLS } = require("../src/data/travelPrayers");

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

// "<" is written as a code, so no text can end the script early.
const toJson = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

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

const writePage = (route, { title, description, image, heading, body = "", data, pageData, photo, canonical = route, noIndex = false, isEmpty = false }) => {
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
    // Starts the main photo right away, before the app asks for it.
    photo ? `<link rel="preload" as="image" href="${escape(photo)}" fetchpriority="high" />` : "",
    data ? `<script type="application/ld+json">${toJson(data)}</script>` : "",
    pageData ? `<script type="application/json" id="${PAGE_DATA_ID}">${toJson({ path: canonical, ...pageData })}</script>` : "",
  ].join("");
  // The app replaces this as soon as it starts.
  const content = isEmpty ? "" : `${HEADER}<main class="wrap plain-page"><h1>${escape(heading || title)}</h1>${body || p(description)}</main>`;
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

// Corrections from the admin page. An API without them answers "not found".
const loadUpdates = async () => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(API.replace(/\/api-graph$/, "/listings/updates"), { signal: AbortSignal.timeout(30000) });
      if (response.status === 404) return NO_UPDATES;
      const { changes, confirmed } = await response.json();
      if (!changes || !confirmed) throw new Error("the API sent no corrections");
      return { changes, confirmed };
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
  return [
    ...rows.filter(({ _id }) => /^[\w-]+$/.test(_id)).map((row) => addExtras(toPlace(row, type, country), extras)),
    ...(morePlaces[country]?.[type] || []).map((row) => fromOpenStreetMap(row, type, country)),
  ];
};

const factsWith = (place, values) => (place.type === "restaurants" ? FACTS.filter(({ key }) => values.includes(place.facts[key])) : []);
const statedFacts = (place) => factsWith(place, ["yes", "no"]).map((fact) => describeFact(place, fact)[0]);
const unclearFacts = (place) => factsWith(place, ["mixed"]).map((fact) => `${fact.label}: ${describeFact(place, fact)[0].toLowerCase()}`);

const shorten = (text, length) => {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length <= length ? line : `${line.slice(0, length).replace(/\s+\S*$/, "")}…`;
};

const describePlace = (place) => {
  if (needsBranchText(place)) return shorten(describeBranch(place), 155);
  const facts = statedFacts(place).filter((fact) => fact !== "Halal certified");
  const kind = describePlaceKind(place);
  if (place.type === "mosques" && place.address) return shorten(`${place.name}, ${kind} at ${shortAddress(place)}. Directions and what's nearby.`, 160);
  const start = `${capital(kind)} in ${placeIn(place.country, place.towns[0] || place.area)}.`;
  const middle = facts.length > 0 ? ` ${capital(facts.join(", ").toLowerCase().replace("muslim", "Muslim"))}.` : "";
  return shorten(`${start}${middle} ${shorten(place.description, 90) || "See the address, directions and what's nearby."}`, 160);
};

const placeItem = (place) => {
  const details = place.type === "restaurants" ? statedFacts(place).join(", ") : capital(describePlaceKind(place));
  return `${a(placePath(place), place.name)}${details ? `. ${escape(details)}` : ""}`;
};

const writePlace = (place, route = placePath(place)) => {
  const { type, country, area } = place;
  writePage(route, {
    canonical: placePath(place),
    // Only a name and a street is too little to be a search result.
    noIndex: isFromMap(place) && !place.phone && !place.website && !place.hours,
    title: placeTitle(place),
    heading: place.name,
    description: describePlace(place),
    image: /^https:\/\//.test(place.image) ? place.image : "",
    photo: place.image,
    data: toStructuredData(place, SITE),
    pageData: { place },
    body: [
      p(`${capital(describePlaceKind(place))} in ${placeIn(country, place.towns[0] || area)}`),
      p(needsBranchText(place) && describeBranch(place)),
      p(place.description),
      ul([...statedFacts(place), ...unclearFacts(place)].map(escape)),
      p(place.address && `Address: ${place.address}`),
      p(place.station && `Getting there: ${place.station}`),
      p(place.phone && `Phone: ${place.phone}`),
      place.hours
        ? h2("Opening hours") + ul(DAY_NAMES.map((day, index) => escape(`${day}: ${describeDay(place.hours[index])}`)))
        : "",
      ul([
        ...[place.towns[0], area].filter(Boolean).map((name) => a(listPath(type, country, name), listTitle(type, country, name))),
        a(listPath(type, country), listTitle(type, country)),
      ]),
    ].join(""),
  });
};

const writeLists = (type, country, places) => {
  const sorted = filterPlaces(places, { sort: type === "restaurants" ? "halal" : "mosque" });
  const areas = countAreas(places);
  const towns = countTowns(places);
  const links = (list) => ul(list.map(([area, count]) => `${a(listPath(type, country, area), areaName(area))} (${count})`));
  const other = type === "restaurants" ? "mosques" : "restaurants";
  const title = listTitle(type, country);
  const description = describeList(type, country, "", places);
  writePage(listPath(type, country), {
    title,
    description,
    body: [
      p(description),
      h2(`By ${COUNTRIES[country].areaLabel.toLowerCase()}`),
      links(areas),
      towns.length > 0 ? h2("By city or district") + links(towns) : "",
      ul(sorted.slice(0, FIRST_PLACES).map(placeItem)),
      ul([a(listPath(other, country), listTitle(other, country)), a(`/shops/${country}`, listTitle("shops", country))]),
    ].join(""),
  });

  // Towns with only a place or two still open, but aren't a search result.
  const smallTowns = [...new Set(places.flatMap((place) => place.towns))].map((town) => [town, 0]);
  const names = new Map([...smallTowns, ...towns, ...areas]);
  names.forEach((count, area) => {
    const route = listPath(type, country, area);
    if (route.includes("?")) {
      console.warn(`"${area}" isn't in src/lib/areas.js, so it has no page of its own`);
      return;
    }
    const here = sorted.filter((place) => isInArea(place, area));
    const inside = countTowns(places.filter((place) => place.area === area));
    const text = describeList(type, country, area, here);
    writePage(route, {
      title: listTitle(type, country, area),
      description: text,
      noIndex: count < MIN_PLACES,
      body: [p(text), links(inside), ul(here.map(placeItem)), ul([a(listPath(type, country), title)])].join(""),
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
const airportRooms = ({ rooms }) =>
  ul(
    rooms.flatMap(([terminal, , spots]) =>
      spots.map(({ where, security }) => escape(`${terminal}: ${SECURITY[security] || ""}${where}`))
    )
  );

const writeAirport = (airport, restaurants) => {
  const { name, code, country, note, rooms } = airport;
  const { inside, nearby } = airportFood(airport, restaurants);
  const terminals = rooms.filter(([, , spots]) => spots.length > 0).map(([terminal]) => terminal);
  writePage(airportPath(airport), {
    title: airportTitle(airport),
    description: `Where to pray at ${name} Airport (${code}): ${terminals.join(", ")}. Which floor, before or after security, and halal food close by.`,
    body: [
      h2("Prayer rooms"),
      airportRooms(airport),
      p(note),
      inside.length > 0 ? h2("Halal food at the airport") + ul(inside.map(placeItem)) : "",
      nearby.length > 0 ? h2("Close to the airport") + ul(nearby.map(({ place }) => placeItem(place))) : "",
      ul([a("/trip/airports", PAGES["/trip/airports"].title), a(`/mosques/${country}`, listTitle("mosques", country))]),
    ].join(""),
  });
};

const writeAdditive = (additive, additives) => {
  const { code, name, verdict, note, job, source } = additive;
  const similar = similarAdditives(additives, additive);
  writePage(additivePath(additive), {
    title: additiveTitle(additive),
    heading: `Is ${code} halal?`,
    description: shorten(`${ANSWERS[verdict]} ${code}, also INS ${plainNumber(additive)}${name ? ` (${name})` : ""}${note || source || job ? `: ${note || source || job}` : "."}`, 155),
    // Without either there is no answer worth finding.
    noIndex: !note && !source,
    pageData: { additive, similar },
    body: [
      p(name),
      p(describeNames(additive)),
      p(ANSWERS[verdict]),
      note && h2("Why") + p(note),
      job && h2("What it does") + p(job),
      source && h2("What it's made from") + p(source),
      additive.notApprovedInUk && h2("Where it's used") + p(NOT_IN_UK),
      h2("Similar additives"),
      ul(similar.map(additiveText)),
      ul([a("/numbers", PAGES["/numbers"].title)]),
    ].filter(Boolean).join(""),
  });
};

const storeText = ({ name, avoid, check, ask }) =>
  h2(name) +
  [["Avoid", avoid], ["Check", check], ["Ask the shop", ask]]
    .map(([heading, words]) => `<h3>${heading}</h3>${ul(words.map(([word, meaning]) => escape(`${word.replace("|", "")}: ${meaning}`)))}`)
    .join("");

const questionText = ({ language, start, food, place }) =>
  h2(`In ${language}`) + ul([start, ...food, ...place].map(({ phrase, meaning }) => escape(`${phrase.replace(/\|/g, "")} ${meaning}`)));

const additiveText = (additive) =>
  `${a(additivePath(additive), `${additive.code} ${additive.name}`.trim())}: ${VERDICTS[additive.verdict]}`;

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
  const prayPages = ["/qibla", "/travel-prayers", "/prayer-calendar"];
  const tripPages = ["/trip/route", "/trip/ramadan", "/trip/airports", "/trip/convenience-stores", "/trip/questions", "/app"];

  const bodies = {
    "/": p(PAGES["/"].description) + ul([...lists, ...cities]) + ul([...pages(["/near", "/numbers", "/swaps", "/trip", ...tripPages, ...prayPages, "/about", "/contact"]), ...guides]),
    "/trip": p(PAGES["/trip"].description) + ul([...pages(tripPages), ...guides]),
    "/qibla":
      p(PAGES["/qibla"].description) +
      ul(CITIES.map(({ name, coords }) => escape(`${name}: ${describeBearing(qiblaBearing(coords)).toLowerCase()}, ${Math.round(qiblaBearing(coords))}° from north`))),
    "/travel-prayers":
      p(PAGES["/travel-prayers"].description) +
      SCHOOLS.map((school) => `<h2>${escape(school.name)}</h2>${ul(RULE_TITLES.map(([key, title]) => escape(`${title}: ${school[key].answer}. ${school[key].text}`)))}`).join(""),
    "/prayer-calendar": p(PAGES["/prayer-calendar"].description) + ul([a("/trip/ramadan", PAGES["/trip/ramadan"].title)]),
    "/trip/ramadan": p(PAGES["/trip/ramadan"].description) + ul(CITIES.map(({ name, country }) => escape(`${name}, ${COUNTRIES[country].name}`))),
    "/trip/airports": p(PAGES["/trip/airports"].description) + AIRPORTS.map((airport) => `<h2>${a(airportPath(airport), `${airport.name} Airport (${airport.code})`)}</h2>${airportRooms(airport)}`).join(""),
    "/trip/convenience-stores": p(PAGES["/trip/convenience-stores"].description) + Object.values(STORE_WORDS).map(storeText).join(""),
    "/trip/questions": p(PAGES["/trip/questions"].description) + Object.values(QUESTIONS).map(questionText).join(""),
    "/app":
      p(PAGES["/app"].description) +
      PHONE_STEPS.map(({ title, steps }) => h2(title) + ul(steps.map(([step, more]) => escape([step, more].filter(Boolean).join(" "))))).join("") +
      h2("Without internet") + ul(OFFLINE.works.map(([name, text]) => escape(`${name}: ${text}`))),
    "/numbers": p(PAGES["/numbers"].description) + ul(additives.map(additiveText)),
    "/swaps":
      p(PAGES["/swaps"].description) +
      SWAPS.map(({ name, why, uses, watch }) => `${h2(name)}${p(why)}${ul(uses.map(([use, how]) => escape(`${use}: ${how}`)))}${p(`Watch for: ${watch}`)}`).join(""),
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

  // What every address opens without internet: nothing but the app itself.
  writePage("/app-shell", { title: PAGES["/"].title, description: PAGES["/"].description, noIndex: true, isEmpty: true });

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
  const [updates, additiveRows, ...placeLists] = await Promise.all([
    loadUpdates(),
    query("{ enumbers { _id Number Name HalalStatusFirst HalalStatusSecond Tag Type __typename } }"),
    ...lists.map(({ type, country }) => loadPlaces(type, country)),
  ]);
  const additives = listAdditives(additiveRows);

  const indexRows = [];
  lists.forEach(({ type, country }, index) => {
    // Closed places get no page, so search engines drop them.
    const { places } = applyUpdates(tidyPlaces(placeLists[index]), updates, type, country);
    writeLists(type, country, places);
    places.forEach((place) => writePlace(place));
    indexRows.push(...places.map(toIndexRow));
    // Links to a second copy still work, and point search engines to the first.
    placeLists[index].forEach(({ id }) => {
      const kept = places.find((place) => place.id === copyOf(id));
      if (kept) writePlace(kept, `/${type}/${country}/${id}`);
    });
    if (type === "restaurants") AIRPORTS.filter((airport) => airport.country === country).forEach((airport) => writeAirport(airport, places));
  });
  additives.forEach((additive) => writeAdditive(additive, additives));
  Object.keys(COUNTRIES).forEach(writeShops);
  writeFixedPages(additives);
  fs.writeFileSync(path.join(BUILD, INDEX_FILE), JSON.stringify(indexRows));
  createServiceWorker({ build: BUILD, api: process.env.REACT_APP_API_URL || API, additiveRows });

  fs.writeFileSync(
    path.join(BUILD, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap
      .map((url) => `<url><loc>${escape(url)}</loc></url>`)
      .join("\n")}\n</urlset>\n`
  );
  console.log(`Created ${written.size} pages for ${SITE}, ${sitemap.length} of them in sitemap.xml`);

  const scripts = path.join(BUILD, "static/js");
  const hasKey = fs.readdirSync(scripts).some((file) => file.endsWith(".js") && /apiKey:"AIza/.test(fs.readFileSync(path.join(scripts, file), "utf8")));
  if (!hasKey) console.warn("Nobody can sign in on /admin in this build: .env.production.local has no REACT_APP_FIREBASE_API_KEY. See the README.");
};

main().catch((error) => {
  console.error(`The pages weren't created: ${error.message}. Don't deploy this build. Try npm run build again.`);
  process.exit(1);
});
