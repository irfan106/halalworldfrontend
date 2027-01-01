// The free OpenFreeMap background, in this site's own colours. Its labels have
// the English name beside the local one.
import { KINDS } from "./kinds";

const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

const COLORS = [
  [/^background$/, "background-color", "#f1f5f2"],
  [/^water$/, "fill-color", "#bcdfe6"],
  [/^waterway$/, "line-color", "#bcdfe6"],
  [/^park$/, "fill-color", "#cfe6d6"],
  [/^landcover_wood$/, "fill-color", "#cfe6d6"],
  [/^landuse_residential$/, "fill-color", "#eaf0ec"],
  [/^building$/, "fill-color", "#e2e9e4"],
  [/^highway_(minor|path)$/, "line-color", "#ffffff"],
];

const loadStyle = async () => {
  const response = await fetch(STYLE_URL);
  if (!response.ok) throw new Error("The map didn't load");
  const style = await response.json();
  return {
    ...style,
    layers: style.layers.map((layer) => {
      const colors = COLORS.filter(([name]) => name.test(layer.id));
      if (colors.length === 0) return layer;
      return { ...layer, paint: { ...layer.paint, ...Object.fromEntries(colors.map(([, key, color]) => [key, color])) } };
    }),
  };
};

// The map library is large, so it only loads with the first map.
export const loadMap = async () => {
  const [{ default: maplibre }, style] = await Promise.all([
    import("maplibre-gl"),
    loadStyle(),
    import("maplibre-gl/dist/maplibre-gl.css"),
  ]);
  return { maplibre, style };
};

// The drawings from components/icons, as plain paths for the pins.
const DRAWINGS = {
  restaurants: "M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17.5 21V3c-2.4 1.6-3.5 4.4-3.5 7.4 0 1.7 1 2.8 3.5 2.8",
  mosques: "M3.5 20.5h17M5.5 20.5V13h13v7.5M6 13c0-4.2 3.6-5 6-8 2.4 3 6 3.8 6 8M12 5V2.5M10.3 20.5v-2.4a1.7 1.7 0 0 1 3.4 0v2.4",
  shops: "M5 8h14l1 12.5H4ZM8.5 11V6.5a3.5 3.5 0 0 1 7 0V11",
};

const WIDTH = 40;
const HEIGHT = 50;
const SCALE = 2;

const drawPin = ({ key, color, ink }) =>
  new Promise((resolve, reject) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH * SCALE}" height="${HEIGHT * SCALE}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
      <path d="M20 48C8 36 3 29 3 19.5a17 17 0 0 1 34 0C37 29 32 36 20 48Z" fill="${color}" stroke="#fff" stroke-width="2.5"/>
      <path d="${DRAWINGS[key]}" transform="translate(10.4 9.8) scale(.8)" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
    const image = new Image(WIDTH * SCALE, HEIGHT * SCALE);
    image.onload = () => resolve([key, image]);
    image.onerror = reject;
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });

export const addPins = async (map) => {
  const pins = await Promise.all(KINDS.map(drawPin));
  pins.forEach(([key, image]) => !map.hasImage(key) && map.addImage(key, image, { pixelRatio: SCALE }));
};

const isSelected = (key) => ["==", ["get", "key"], key];
const pinSize = (key) => ["case", isSelected(key), 1.3, 0.85];
const pinOrder = (key) => ["case", isSelected(key), 1, 0];

export const addPlaceLayers = (map, data) => {
  map.addSource("places", { type: "geojson", data, cluster: true, clusterRadius: 42, clusterMaxZoom: 14 });
  map.addLayer({
    id: "groups",
    type: "circle",
    source: "places",
    filter: ["has", "point_count"],
    paint: {
      "circle-color": "#0f4728",
      "circle-radius": ["step", ["get", "point_count"], 17, 10, 21, 50, 26],
      "circle-stroke-color": "#fff",
      "circle-stroke-width": 3,
    },
  });
  map.addLayer({
    id: "group-counts",
    type: "symbol",
    source: "places",
    filter: ["has", "point_count"],
    layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Bold"], "text-size": 14, "text-allow-overlap": true },
    paint: { "text-color": "#fff" },
  });
  map.addLayer({
    id: "pins",
    type: "symbol",
    source: "places",
    filter: ["!", ["has", "point_count"]],
    layout: {
      "icon-image": ["get", "kind"],
      "icon-size": pinSize(""),
      "icon-anchor": "bottom",
      "icon-allow-overlap": true,
      "symbol-sort-key": pinOrder(""),
      "text-field": ["step", ["zoom"], "", 15, ["get", "name"]],
      "text-font": ["Noto Sans Bold"],
      "text-size": 13,
      "text-anchor": "top",
      "text-offset": [0, 0.2],
      "text-max-width": 9,
      "text-optional": true,
    },
    // Only known to the neighbourhood, so the pin is fainter.
    paint: {
      "icon-opacity": ["case", ["get", "isApproximate"], 0.6, 1],
      "text-color": "#1c2b23",
      "text-halo-color": "#fff",
      "text-halo-width": 1.6,
    },
  });
};

export const markSelected = (map, key) => {
  map.setLayoutProperty("pins", "icon-size", pinSize(key || ""));
  map.setLayoutProperty("pins", "symbol-sort-key", pinOrder(key || ""));
};

export const toGeoJson = (items) => ({
  type: "FeatureCollection",
  features: items.map(({ key, kind, item, coords }) => ({
    type: "Feature",
    properties: { key, kind, name: item.name, isApproximate: Boolean(item.isApproximate) },
    geometry: { type: "Point", coordinates: [coords.lng, coords.lat] },
  })),
});
