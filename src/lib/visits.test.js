import { cleanReferrer, visitUrl } from "./visits";

test("a visit sends the page and nothing about the visitor", () => {
  const url = new URL(
    visitUrl({ account: "example", path: "/restaurants/jp/kyoto", title: "Kyoto & more", referrer: "https://www.reddit.com/", width: 390 })
  );
  expect(url.origin + url.pathname).toBe("https://example.goatcounter.com/count");
  const { rnd, ...sent } = Object.fromEntries(url.searchParams);
  expect(sent).toEqual({ p: "/restaurants/jp/kyoto", t: "Kyoto & more", r: "https://www.reddit.com/", s: "390" });
});

test("searches never leave with the address the visitor came from", () => {
  const sent = (referrer) =>
    new URL(visitUrl({ account: "example", path: "/", title: "Home", referrer, width: 390 })).searchParams.get("r");
  expect(sent("https://halal-world.co.in/restaurants/jp?q=my+private+search")).toBe("");
  expect(sent("https://www.google.com/search?q=halal+kyoto#top")).toBe("https://www.google.com/search");
  expect(cleanReferrer("")).toBe("");
  expect(cleanReferrer("android-app://com.reddit.frontpage/")).toBe("");
});
