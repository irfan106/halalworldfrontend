import { visitUrl } from "./visits";

test("a visit sends the page and nothing about the visitor", () => {
  const url = new URL(
    visitUrl({ account: "example", path: "/restaurants/jp/kyoto", title: "Kyoto & more", referrer: "https://www.reddit.com/", width: 390 })
  );
  expect(url.origin + url.pathname).toBe("https://example.goatcounter.com/count");
  const { rnd, ...sent } = Object.fromEntries(url.searchParams);
  expect(sent).toEqual({ p: "/restaurants/jp/kyoto", t: "Kyoto & more", r: "https://www.reddit.com/", s: "390" });
});
