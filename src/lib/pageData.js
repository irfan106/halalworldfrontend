// scripts/create-pages.js writes the place or additive a page is about into the
// page itself. The app can then show it at once, without waiting for the API.
export const PAGE_DATA_ID = "page-data";

let pageData;

// What this page was sent with, if it is about `path`.
export const readPageData = (path) => {
  if (pageData === undefined) {
    try {
      pageData = JSON.parse(document.getElementById(PAGE_DATA_ID)?.textContent || "null");
    } catch {
      pageData = null;
    }
  }
  return pageData?.path === path ? pageData : null;
};
