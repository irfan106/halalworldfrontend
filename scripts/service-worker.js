// Lets the site open without internet. "npm run build" fills in BUILD below and
// writes this file to build/sw.js (see scripts/create-service-worker.js).
//
// - Pages come from the internet when there is some. Without it, every address
//   opens the same empty page (/app-shell), and the app draws the rest.
// - The site's own files are kept the first time the site is opened.
// - Lists of places are kept after they have been opened once.
// Nothing a visitor typed, photographed or searched for is kept here.
/* eslint-disable no-restricted-globals */
const BUILD = { needed: [], files: [], lists: [] };

const FILES = "halal-world-files";
const DATA = "halal-world-lists";
// Until January 2027 lists came from our API and were kept here.
const OLD_DATA = "halal-world-data";
const SHELL = "/app-shell";
const PAGE_WAIT = 6000;
const LIST_WAIT = 8000;

const isHashed = (path) => path.startsWith("/static/");

const keepNeeded = async () => {
  const cache = await caches.open(FILES);
  const add = async (path) => {
    // A hash in the name means the contents never change.
    if (isHashed(path) && (await cache.match(path))) return;
    const response = await fetch(path, { cache: isHashed(path) ? "default" : "no-cache" });
    if (!response.ok || response.redirected) throw new Error(`${path} didn't load`);
    await cache.put(path, response);
  };
  // The page goes last, so it never points at files that aren't here yet.
  await Promise.all(BUILD.needed.filter((path) => path !== SHELL).map(add));
  await add(SHELL);
};

const dropOldFiles = async () => {
  const cache = await caches.open(FILES);
  const current = new Set([...BUILD.needed, ...BUILD.files]);
  const kept = await cache.keys();
  await Promise.all(kept.filter(({ url }) => !current.has(new URL(url).pathname)).map((request) => cache.delete(request)));
};

// Someone who kept lists the old way still has them on the next trip without
// internet. If that fails, the old ones are tried again next time.
const moveOldLists = async () => {
  if (!(await caches.has(OLD_DATA))) return;
  const cache = await caches.open(DATA);
  await cache.addAll(BUILD.lists);
  await caches.delete(OLD_DATA);
};

self.addEventListener("install", (event) => event.waitUntil(keepNeeded()));

self.addEventListener("activate", (event) =>
  event.waitUntil(
    Promise.all([dropOldFiles(), moveOldLists().catch(() => {}), self.registration.navigationPreload?.enable(), self.clients.claim()])
  )
);

// The internet first. A connection that hangs counts as none, if there is a copy.
const freshOr = async (load, copy, wait) => {
  let timer;
  const loading = load();
  const late = new Promise((resolve) => {
    timer = setTimeout(async () => {
      const kept = await copy();
      if (kept) resolve(kept);
    }, wait);
  });
  try {
    return await Promise.race([loading, late]);
  } catch (error) {
    const kept = await copy();
    if (kept) return kept;
    throw error;
  } finally {
    clearTimeout(timer);
  }
};

const openPage = (event) =>
  freshOr(
    async () => (await event.preloadResponse) || fetch(event.request),
    () => caches.match(SHELL),
    PAGE_WAIT
  );

const openFile = async (request, path) => {
  const cache = await caches.open(FILES);
  const kept = await cache.match(path);
  if (kept) return kept;
  const response = await fetch(request);
  if (response.ok && isHashed(path)) await cache.put(path, response.clone());
  return response;
};

// Logos and other files that keep their name when they change.
const openNamedFile = (request, path) => freshOr(() => fetch(request), () => caches.match(path), LIST_WAIT);

// Lists of places and the search index: the newest, or the one opened last.
const openList = async (request, path, event) => {
  const cache = await caches.open(DATA);
  return freshOr(
    async () => {
      const response = await fetch(request);
      if (response.ok) event.waitUntil(cache.put(path, response.clone()));
      return response;
    },
    () => cache.match(path),
    LIST_WAIT
  );
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") event.respondWith(openPage(event));
  else if (isHashed(url.pathname)) event.respondWith(openFile(request, url.pathname));
  else if (BUILD.needed.includes(url.pathname)) event.respondWith(openNamedFile(request, url.pathname));
  else if (BUILD.lists.includes(url.pathname)) event.respondWith(openList(request, url.pathname, event));
});
