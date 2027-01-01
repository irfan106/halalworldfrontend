// Lets the site open without internet. "npm run build" fills in BUILD below and
// writes this file to build/sw.js (see scripts/create-service-worker.js).
//
// - Pages come from the internet when there is some. Without it, every address
//   opens the same empty page (/app-shell), and the app draws the rest.
// - The site's own files are kept the first time the site is opened.
// - Lists from our API are kept after they have been opened once.
// Nothing a visitor typed, photographed or searched for is kept here.
/* eslint-disable no-restricted-globals */
const BUILD = { needed: [], files: [], api: "" };

const FILES = "halal-world-files";
const DATA = "halal-world-data";
const SHELL = "/app-shell";
const E_NUMBERS = "/offline/e-numbers.json";
const PAGE_WAIT = 6000;
const LIST_WAIT = 8000;
// Each list can be close to 1 MB, so only the newest few stay.
const MAX_LISTS = 24;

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

self.addEventListener("install", (event) => event.waitUntil(keepNeeded()));

self.addEventListener("activate", (event) =>
  event.waitUntil(
    Promise.all([dropOldFiles(), self.registration.navigationPreload?.enable(), self.clients.claim()])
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

const openIndex = async (request, event) => {
  const cache = await caches.open(DATA);
  return freshOr(
    async () => {
      const response = await fetch(request);
      if (response.ok) event.waitUntil(cache.put("/places-index.json", response.clone()));
      return response;
    },
    () => cache.match("/places-index.json"),
    LIST_WAIT
  );
};

const openFont = async (url) => {
  const cache = await caches.open(DATA);
  const kept = await cache.match(url);
  if (kept) return kept;
  const response = await fetch(url, { mode: "cors", credentials: "omit" });
  if (response.ok) await cache.put(url, response.clone());
  return response;
};

// A question to the API as an address, so its answer can be kept under it.
const toKey = async (text) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  const name = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${self.location.origin}/offline/list/${name}`;
};

const keepList = async (key, response) => {
  const { data } = await response.clone().json();
  // A few broken records are normal. An answer with nothing in it isn't kept.
  if (!data || !Object.values(data).every((rows) => rows?.length > 0)) return;
  const cache = await caches.open(DATA);
  // Taken out first, so the newest answers are last.
  await cache.delete(key);
  await cache.put(key, response);
  const lists = (await cache.keys()).filter(({ url }) => url.includes("/offline/list/"));
  await Promise.all(lists.slice(0, -MAX_LISTS).map((request) => cache.delete(request)));
};

const askApi = async (event) => {
  const text = await event.request.clone().text();
  const key = await toKey(text);
  const isENumbers = JSON.parse(text).operationName === "GetENumbers";
  return freshOr(
    async () => {
      const response = await fetch(event.request);
      if (response.ok) event.waitUntil(keepList(key, response.clone()).catch(() => {}));
      return response;
    },
    async () => (await caches.match(key)) || (isENumbers ? caches.match(E_NUMBERS) : undefined),
    LIST_WAIT
  );
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method === "POST") {
    if (request.url === BUILD.api) event.respondWith(askApi(event));
    return;
  }
  if (request.method !== "GET") return;
  if (["fonts.googleapis.com", "fonts.gstatic.com"].includes(url.hostname)) {
    event.respondWith(openFont(request.url));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") event.respondWith(openPage(event));
  else if (isHashed(url.pathname)) event.respondWith(openFile(request, url.pathname));
  else if (url.pathname === "/places-index.json") event.respondWith(openIndex(request, event));
  else if (BUILD.needed.includes(url.pathname)) event.respondWith(openNamedFile(request, url.pathname));
});
