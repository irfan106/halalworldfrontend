<p align="center">
  <img src="public/stamp.svg" alt="Halal World logo" width="150" />
</p>

<h1 align="center">Halal World</h1>

<p align="center">
  Halal food and a place to pray, wherever you land.<br />
  Restaurants, mosques, prayer rooms and shops in Japan, South Korea and Canada.
</p>

<p align="center">
  <a href="https://halal-world.co.in"><b>Open the website</b></a>
  &nbsp;|&nbsp;
  <a href="https://github.com/irfan106/halalworldbackend">Backend repository</a>
</p>

![Home page with a search box above landmarks from Japan, South Korea and Canada](docs/screenshots/home.webp)

This repository holds the website. It is a React app. Its listings come from the
[Halal World GraphQL API](https://github.com/irfan106/halalworldbackend) when it is built, so visitors don't wait for a
database.

## What it does

### Find

- **Search everything:** one box for restaurants, mosques, shops, cities, airports and E-numbers. It forgives spelling,
  so "ramen Shinjoku" finds Shinjuku.
- **Near me:** the closest food, place to pray and halal shop, in a list and on a map. Works from your location, a city or
  any spot on the map. Your location never goes into the page address and is never stored.

### Eat

- **Restaurants:** 1,613 listings (Japan 915, South Korea 380, Canada 318). Search by name, dish, city or
  station, pick a type of food, or sort by distance from you. Filter by halal certified, no pork, no alcohol,
  prayer room and Muslim menu. "Open now" covers the restaurants whose hours are known, and says how many that is.
- **Halal shops:** 189 supermarkets, groceries, butchers and spice shops, with an "Open now" filter.
- **Ingredient checker:** scan a barcode, photograph the ingredients or paste them, in English, French, Japanese,
  Korean, Chinese, Thai, Malay or Indonesian, and see which are halal,
  depend on their source, are doubtful or are haram. Products you checked can be reopened, and go on a shopping list
  with their answers, all kept in the browser. The 435 additives can be searched too,
  and each has its own page, such as `/numbers/e471`.
- **Halal swaps:** what to cook with instead of mirin, wine, gelatin, lard and more, with a source for each.

### Pray

- **Mosques and prayer rooms:** 564 listings, with today's prayer times.
- **Airport prayer rooms:** which terminal and floor at 13 airports, and whether it is before or after security.
  Each airport has its own page, such as `/trip/airports/tokyo-narita`.
- **Ramadan times:** suhoor and iftar for every day of the month in 19 cities, with a choice of calculation method.

- **Qibla:** the direction from your spot or any of 19 cities. A phone works as a compass, corrected for magnetic north.
  Elsewhere it is explained in plain words, with a line on a street map.
- **Praying while you travel:** when prayers may be shortened or combined in five schools, with a source for each rule.
- **Calendar files:** prayer times or Ramadan times for a trip, as an `.ics` file made in the browser.

### Travel

- **Food along your route:** choose two cities and see where to eat and pray at each main stop.
- **City guides:** one day in each of 12 cities, planned around meals and prayers: Tokyo, Kyoto, Osaka, Hiroshima,
  Fukuoka, Sapporo, Seoul, Busan, Jeju, Toronto, Vancouver and Montreal.
- **Convenience store guide:** what to look for on a label, with Japanese and Korean words.
- **Questions for a restaurant:** ask about pork, alcohol, broth and shared pans in Japanese or Korean. Each one plays
  aloud with the phone's own voice, or fills the screen with answers the staff can point at.
- **My trip plan:** saved places put into days, with prayer times and opening hours for each date. The share link holds
  the whole plan after the `#`, so it never reaches a server.

### On every page

- **My rules:** set your own halal rules once and they apply everywhere. Text size is here too.
- **Still correct?** One tap on a restaurant or mosque says it's right, closed, moved or no longer halal. Each listing says
  when it was last checked, and visitors can send photos of a menu, certificate or entrance, which appear once approved.
- **Six languages:** English, Malay, Indonesian, Arabic, Urdu and Hindi. The pages with long texts about religious rules
  and labels are in English only. Each language has its own addresses, such as `/ar/restaurants/jp/kyoto`. A native speaker hasn't checked the translations yet, and the site says so.
- **Dark colours:** follow the device, or choose them in My rules.
- **Saved places:** keep restaurants and mosques in the browser and compare them side by side. No account needed.
- **Works without internet:** saved places, the trip plan, prayer times, E-numbers, store words and lists opened before.
- **On a phone's home screen:** it installs like an app, from a button where the browser allows one. `/app` has the steps for iPhone, Android and computers.
- **Suggest a place, report a mistake, or write to us:** messages arrive in a Google Form.

The site never guesses. When a listing doesn't say whether a place serves pork or alcohol, it shows "Not stated".
Halal World does not certify any place itself.

## Screenshots

| Restaurants | A restaurant's details |
| --- | --- |
| ![Restaurant search with pictures of each type of food](docs/screenshots/restaurants.webp) | ![Panel showing halal details for one restaurant](docs/screenshots/place.webp) |
| **Ingredient checker** | **Mosques and prayer rooms** |
| ![Box to paste a food label, beside what each answer means](docs/screenshots/ingredients.webp) | ![Mosque search with today's prayer times](docs/screenshots/mosques.webp) |
| **Ramadan times** | **Food along your route** |
| ![Suhoor and iftar times for Tokyo](docs/screenshots/ramadan.webp) | ![Stops between Tokyo and Kyoto with restaurants at each](docs/screenshots/route.webp) |
| **City guide** | **Airport prayer rooms** |
| ![One day in Kyoto, starting at Fushimi Inari](docs/screenshots/guide.webp) | ![Prayer rooms by terminal at Tokyo Haneda](docs/screenshots/airports.webp) |

### On a phone

![Home, restaurants and ingredient checker on a phone](docs/screenshots/phone.webp)

## Built with

- [React 18](https://react.dev) with Create React App and [React Router 6](https://reactrouter.com)
- Plain CSS for all styling. Side panels are the browser's own `<dialog>`. Most icons are
  [Material Icons](https://github.com/google/material-design-icons), copied to `src/icons`.
- The [Wix Madefor](https://github.com/wix/wixmadefor) typeface, served from this site
- [adhan](https://github.com/batoulapps/adhan-js) to calculate prayer times in the browser
- [MapLibre GL JS](https://maplibre.org) with free [OpenFreeMap](https://openfreemap.org) maps, which need no key. The map
  only loads on the Near me page.
- [Firebase Hosting](https://firebase.google.com/docs/hosting)

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
git clone https://github.com/irfan106/halalworldfrontend.git
cd halalworldfrontend
npm install
npm start
```

The site opens at http://localhost:3000 and uses the live API, so it works without the backend.

### Use a local backend instead

Start the [backend](https://github.com/irfan106/halalworldbackend) first, then create a file called
`.env.development.local`:

```sh
REACT_APP_API_URL=http://localhost:5001/demo-halal-world/us-central1/api/api-graph
```

Restart `npm start` after changing it. Git ignores this file, and `npm run build` doesn't read it.

## Commands

| Command | What it does |
| --- | --- |
| `npm start` | Runs the site locally and reloads when you save. |
| `npm test` | Runs the tests. Add `-- --watchAll=false` to run them once. |
| `npm run build` | Makes the production site in `build/`, then an HTML file for every page. |

### Pages for search engines and link previews

Google and apps such as WhatsApp read a page before, or without, running JavaScript. After each build,
[`scripts/create-pages.js`](scripts/create-pages.js) asks the live API for every listing and writes an HTML file for each
page, about 4,400 in all, with its title, picture and main text. It also writes `sitemap.xml`, the list of pages for
search engines, and `404.html`.

The same script writes the lists the site reads: every restaurant and mosque of a country and every E-number, in `/lists`,
and `places-index.json`, the short list of every place that the search box reads. With `npm start` the lists come from the
API instead, and there is no `places-index.json`, so the search page only works in a build.

- **Build and deploy again after changing listings in the Firebase console.** Until then the site shows the old ones, and
  the address of a new one is "not found" to search engines. Corrections made on the [admin page](#admin-page) show
  within about five minutes without that.
- If the API can't be reached, the build fails. Don't deploy it: search engines would think the places are gone.
- Titles and descriptions are in [`src/lib/pageMeta.js`](src/lib/pageMeta.js), used by both the site and the script.
- Each place's address and hours are also written in the [schema.org](https://schema.org) format search engines read, from
  [`src/lib/structuredData.js`](src/lib/structuredData.js). It must never say more than the page does.
- Each city has its own Ramadan page, such as `/trip/ramadan/tokyo`, with the next Ramadan at the time of the build. **Build
  and deploy once after Ramadan ends**, so search engines see next year's times.
- Restaurants that are in the database twice, or have closed, are in
  [`src/data/listing-fixes.json`](src/data/listing-fixes.json). Copies are joined and lead to one page, and closed places
  leave the lists. Where two copies disagree, the page says to ask first.
- Prefectures and provinces have their own pages, such as `/restaurants/jp/kyoto`. Their names are in
  [`src/lib/areas.js`](src/lib/areas.js). Cities and districts with at least three places have pages too, such as
  `/restaurants/jp/nagoya`. They are listed in [`src/data/towns.js`](src/data/towns.js), with the words that show an
  address is there.
- E-number corrections and the numbers the API lacks are in [`src/data/additives.json`](src/data/additives.json). Names
  follow the UK's list of approved additives, and answers were compared with five halal lists (named on the About page).
  Where one has a doubt the note gives it, and a number on none of them is shown as "Not rated". Where fatwa councils
  disagree, as on E120 and E904, the answer is "Scholars differ".
- Each page also carries the details of its own place or additive, so a phone shows them without waiting for a list.
- Most places in Canada, and some in Japan and South Korea, come from OpenStreetMap, in
  [`places-canada.json`](src/data/places-canada.json), [`places-japan.json`](src/data/places-japan.json) and
  [`places-korea.json`](src/data/places-korea.json), not from the API. "Halal" there is a volunteer's note, not a
  certificate, so these places say "Certification not stated".

| Variable | Default | Used for |
| --- | --- | --- |
| `REACT_APP_API_URL` | The live API | Where the site gets its listings |
| `SITE_URL` | `https://halal-world.co.in` | Links inside the pages and sitemap |
| `PREVIEW_API_URL` | The live API | Where the pages get their listings |

### Without internet

The build also writes `sw.js`, a service worker, from [`scripts/service-worker.js`](scripts/service-worker.js). It keeps the
site's own files (about 1.5 MB before compression), every E-number, and the lists a visitor has opened. Pages and lists still
come from the internet first, so nobody sees old details while they're connected. Maps, photos and the barcode reader
aren't kept. With `npm start` there is no service worker, so test this in a build.

### Speed

- Each page's code and styles are a file of their own, loaded when the page is opened or its link is touched.
  [`src/pages.js`](src/pages.js) lists them, and the HTML of each page names the files it needs so they load at once.
- Styles used by several pages are in [`src/styles.js`](src/styles.js). Their order matters: later ones win.

### Security

- [`firebase.json`](firebase.json) tells browsers which addresses the site may load code from, send data to or show in a
  frame. **Add a new outside service there too**, or the browser blocks it.
- Small scripts inside `public/index.html` are allowed by a hash of their text. After changing one, the build stops and
  prints the new hash to put in `firebase.json`.

### Visit counts

The live site counts page views with [GoatCounter](https://www.goatcounter.com), without cookies.
[`src/lib/visits.js`](src/lib/visits.js) sends the page, its title, the site the visitor came from and the screen width,
and never what they typed. If you run your own copy, change `ACCOUNT` there, or empty it to turn counting off.

### Admin page

`/admin` is for the people who run the site. It shows what visitors reported and the photos waiting for approval, and
can correct, close or add a restaurant or mosque without touching code. Changes show on the site within about five minutes. Search
results on the site and in Google follow after the next build and deploy.

Signing in uses a Google account. To set it up once:

1. In the [Firebase console](https://console.firebase.google.com/project/halal-world-dc9dd/settings/general), add a web app
   and copy its `appId` into [`src/lib/firebaseConfig.js`](src/lib/firebaseConfig.js). Put its `apiKey` in a file named
   `.env.production.local`, which git ignores, as `REACT_APP_FIREBASE_API_KEY=...`. Without it the build still works, but
   nobody can sign in. `firebase apps:sdkconfig WEB` shows both values again.
2. Under Authentication, turn on Google sign-in and add `halal-world.co.in` to the authorised domains.
3. In the backend, put the email addresses that may sign in to `functions/.env.halal-world-dc9dd` as `ADMIN_EMAILS=...`, separated by commas,
   then deploy the functions.

With a local backend, choose any account named `admin@example.com` in the emulator's sign-in window.

### Languages

English is written where it's used, as `t("Near me")`. Each file in [`src/locales`](src/locales) has the same sentences in
one language, and a test fails when one is missing or loses a name or link. To correct a translation, edit the right-hand
side in that file.

The address says which language a page is in: `/ar/near` is `/near` in Arabic. After a build,
[`scripts/language-pages.js`](scripts/language-pages.js) writes the home page, the lists, Near me and Qibla in each language,
with links between the versions for search engines. Which pages those are is in
[`src/lib/languagePages.js`](src/lib/languagePages.js). Every other address under `/ar` opens the same app, by the
`rewrites` in `firebase.json`, and stays out of search results.

## Deploy

You need the [Firebase CLI](https://firebase.google.com/docs/cli) and access to the `halal-world-dc9dd` project.

```sh
npm run build
firebase deploy --only hosting
```

## Where things are

```
public/              Logo, icons and pictures for shared links
scripts/             Makes a page for each listing, and each language, after a build
src/
  components/
    home/            Home page
    explore/         Restaurant and mosque lists, cards and filters
    place/           The full page of one restaurant or mosque
    shops/           Halal shops
    ingredients/     Ingredient checker and additive list
    trip/            Routes, city guides, Ramadan, airports, store guide, questions to ask
    saved/           Saved places, comparing them, the trip plan and the shopping list
    admin/           Reports, photos and corrections, for the people who run the site
    app/             How to put the site on a phone, and what works without internet
    swaps/           What to cook with instead
    settings/        My rules, language, colours and text size
    contact/         Suggest, report and write to us
    about/           About page
    layout/          Header, footer and "page not found"
    controls/        Dropdown used across the site
    icons/           Icons drawn for this site
  data/              Shops, airports, cities, guides, routes and map positions
  icons/             Material Icons
  fonts.css          The typeface
  lib/               Halal rules, prayer times, opening hours, saved places
  locales/           The site's words in five other languages
```

### Contact form

The form sends to a Google Form. Its address and question ids are in [`src/lib/message.js`](src/lib/message.js).
Google doesn't let the site read its reply, so if that Google Form is closed or its questions are replaced, visitors
still see "Message sent". Update the ids if you ever change the form.

## Where the information comes from

- Restaurant and mosque details come from Halal World's own listings, and most of those in Canada and some in Japan and South Korea from
  OpenStreetMap.
- About 150 restaurants' opening hours come from their own websites, linked beside the hours, and most phone numbers in
  Japan do too.
- Map positions, shops and the other opening hours are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
- Scanned products come from [Open Food Facts](https://world.openfoodfacts.org), under the
  [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Photos of labels are read by Google Cloud
  Vision through [the backend](https://github.com/irfan106/halalworldbackend#reading-photos-of-labels) and aren't saved.
- Prayer times are calculated and can differ from a mosque's own by a few minutes.

Details change, so confirm with the place before you rely on them.

## Contact

[Telegram](https://t.me/+DiLXpa9pNHFiN2U1) or [ir.irfan106@gmail.com](mailto:ir.irfan106@gmail.com)
