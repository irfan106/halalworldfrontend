// Writes the pages in another language, such as /ar/restaurants/jp/kyoto.
// src/lib reads its language once, when it is loaded. So the words are set
// first and the site's own code is loaded again, once for each language.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "..", "src");
const MIN_PLACES = 3;
const FIRST_PLACES = 24;

const loadIn = (code) => {
  const words = JSON.parse(fs.readFileSync(path.join(SRC, "locales", `${code}.json`), "utf8"));
  Object.keys(require.cache).filter((file) => file.startsWith(SRC)).forEach((file) => delete require.cache[file]);
  global.halalWorldWords = { code, words };
  return {
    words,
    ...require("../src/lib/areas"),
    ...require("../src/lib/i18n"),
    ...require("../src/lib/languagePages"),
    ...require("../src/lib/pageMeta"),
    ...require("../src/lib/places"),
    ...require("../src/lib/prayerPlaces"),
    ...require("../src/lib/qibla"),
    ...require("../src/lib/shops"),
    COUNTRIES: require("../src/lib/countries").COUNTRIES,
    CITIES: require("../src/data/cities").CITIES,
  };
};

// The words as a file of their own, which the page reads just before the app.
// The name starts with "language-", so phones don't keep it for everyone.
const writeWords = (build, code, words) => {
  const text = `window.halalWorldWords=${JSON.stringify({ code, words }).replace(/\u2028|\u2029/g, " ")};`;
  const hash = crypto.createHash("sha256").update(text).digest("hex").slice(0, 8);
  const file = `/static/js/language-words-${code}.${hash}.js`;
  fs.writeFileSync(path.join(build, file), text);
  return file;
};

// `writePage` and `html` come from create-pages.js.
const writeLanguage = ({ code, build, byType, shops, writePage, html: { a, escape, h2, p, ul } }) => {
  const site = loadIn(code);
  const { areaLabel, CITIES, COUNTRIES, listHeading, LANGUAGE, listPath, PAGES, t } = site;
  const language = { ...LANGUAGE, script: writeWords(build, code, site.words) };
  const comma = ["ar", "ur"].includes(code) ? "، " : ", ";
  const to = (route) => site.pathIn(code, route);
  const link = (route, text) => a(to(route), text);
  const countries = Object.keys(COUNTRIES);
  const countryLinks = ["restaurants", "mosques", "shops"].flatMap((type) =>
    countries.map((country) => link(`/${type}/${country}`, listHeading(type, country)))
  );
  const menu = [...countryLinks, link("/near", PAGES["/near"].title), link("/qibla", PAGES["/qibla"].title)];
  const write = (route, page) => {
    if (!site.hasLanguagePages(route)) throw new Error(`${route} has no page in other languages`);
    writePage(to(route), { ...page, english: route, language, nav: `<nav aria-label="${escape(t("Menu"))}">${ul(menu)}</nav>` });
  };
  // Only links to pages that exist in this language.
  const areaLinks = (type, country, list) =>
    ul(list.filter(([, count]) => count >= MIN_PLACES).map(([area, count]) => `${link(listPath(type, country, area), areaLabel(area))} (${count})`));

  const facts = (place) =>
    site.FACTS.filter(({ key }) => ["yes", "no"].includes(place.facts[key])).map((fact) => site.describeFact(place, fact)[0]);
  // A place has a page in English only.
  const placeItem = (place) => {
    const { key, one } = place.type === "mosques" ? site.prayerKind(place) : {};
    const kind = key === "other" ? "prayer room" : one;
    const details = place.type === "restaurants" ? facts(place).join(comma) : t(kind[0].toUpperCase() + kind.slice(1));
    return `${a(site.placePath(place), place.name)}${details ? `: ${escape(details)}` : ""}`;
  };

  const writeList = (type, country, places) => {
    const sorted = site.filterPlaces(places, { sort: type === "restaurants" ? "halal" : "mosque" });
    const areas = site.countAreas(places);
    const towns = site.countTowns(places);
    const area = COUNTRIES[country].areaLabel.toLowerCase();
    const isFood = type === "restaurants";
    const about = (name, here) => ({
      title: site.listPageTitle(type, country, name),
      heading: listHeading(type, country, name),
      description: site.describeListHere(type, country, name, here),
    });
    const whole = about("", places);
    write(listPath(type, country), {
      ...whole,
      crumbs: [["Halal World", to("/")]],
      body: [
        p(whole.description),
        h2(isFood ? t("Restaurants by {area}", { area }) : t("Places to pray by {area}", { area })),
        areaLinks(type, country, areas),
        towns.length > 0 ? h2(isFood ? t("Restaurants by city or district") : t("Places to pray by city or district")) + areaLinks(type, country, towns) : "",
        ul(sorted.slice(0, FIRST_PLACES).map(placeItem)),
      ].join(""),
    });
    new Map([...towns, ...areas]).forEach((count, name) => {
      const route = listPath(type, country, name);
      if (count < MIN_PLACES || route.includes("?")) return;
      const here = sorted.filter((place) => site.isInArea(place, name));
      const page = about(name, here);
      write(route, {
        ...page,
        crumbs: [[whole.heading, to(listPath(type, country))]],
        body: [
          p(page.description),
          areaLinks(type, country, site.countTowns(places.filter((place) => place.area === name))),
          ul(here.map(placeItem)),
          ul([link(listPath(type, country), whole.heading)]),
        ].join(""),
      });
    });
  };
  ["restaurants", "mosques"].forEach((type) => countries.forEach((country) => writeList(type, country, byType[type][country])));

  countries.forEach((country) => {
    const here = shops.filter((shop) => shop.country === country);
    const description = site.describeListHere("shops", country, "", here);
    write(`/shops/${country}`, {
      title: site.listPageTitle("shops", country),
      heading: listHeading("shops", country),
      description,
      crumbs: [["Halal World", to("/")]],
      body: p(description) + ul(here.map(({ name, kind, area }) => escape([name, t(kind), areaLabel(area)].filter(Boolean).join(comma)))),
    });
  });

  const cityLists = (type) =>
    ul(
      [...new Map(CITIES.map(({ area, country }) => [listPath(type, country, area), [country, area]]))]
        .filter(([, [country, area]]) => byType[type][country].filter((place) => site.isInArea(place, area)).length >= MIN_PLACES)
        .map(([route, [country, area]]) => link(route, listHeading(type, country, area)))
    );
  write("/", {
    title: PAGES["/"].title,
    heading: t("Halal food and a place to pray, wherever you land"),
    description: PAGES["/"].description,
    body: p(PAGES["/"].description) + cityLists("restaurants") + cityLists("mosques"),
  });
  write("/near", {
    title: PAGES["/near"].title,
    description: PAGES["/near"].description,
    body: p(PAGES["/near"].description) + cityLists("restaurants") + cityLists("mosques"),
  });
  write("/qibla", {
    title: PAGES["/qibla"].title,
    description: PAGES["/qibla"].description,
    body:
      p(PAGES["/qibla"].description) +
      ul(
        CITIES.map(({ name, coords }) => {
          const bearing = site.qiblaBearing(coords);
          return escape(`${t(name)}: ${site.describeBearing(bearing)}${comma}${Math.round(bearing)}°`);
        })
      ),
  });

  // firebase.json opens this for every other address in this language.
  writePage(to("/app-shell"), { title: PAGES["/"].title, description: PAGES["/"].description, english: "/app-shell", language, noIndex: true, isEmpty: true });
};

module.exports = { writeLanguage };
