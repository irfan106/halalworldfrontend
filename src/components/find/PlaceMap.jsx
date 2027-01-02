import React, { useEffect, useRef, useState } from "react";
import { distanceKm } from "../../lib/geo";
import { addPins, addPlaceLayers, loadMap, markSelected, toGeoJson } from "./mapStyle";
import { t } from "../../lib/i18n";
import { MAP_WORDS } from "../../lib/mapWords";

const START_ZOOM = 14;
// How many of the closest places fit in the first view.
const IN_VIEW = 8;
// Keeps a chosen pin above the card that describes it.
const ABOVE_CARD = [0, -120];

const toPosition = ({ lat, lng }) => [lng, lat];

// A map of `items`. Everything on it is also in the list beside it, so nobody
// needs the map to find a place.
const PlaceMap = ({ items, origin, selected, onSelect, onMove, children }) => {
  const box = useRef(null);
  const map = useRef(null);
  const marker = useRef(null);
  const [status, setStatus] = useState("loading");
  const isReady = status === "ready";

  // The newest values, for listeners that are added once.
  const latest = useRef({});
  latest.current = { items, origin, selected, onSelect, onMove };

  useEffect(() => {
    let active = true;
    const start = async () => {
      const { maplibre, style } = await loadMap();
      if (!active) return;
      const view = new maplibre.Map({
        container: box.current,
        style,
        center: toPosition(latest.current.origin),
        zoom: START_ZOOM,
        maxZoom: 18,
        minZoom: 3,
        // The page scrolls past the map, and two fingers or Ctrl move it.
        cooperativeGestures: true,
        locale: MAP_WORDS,
        dragRotate: false,
        pitchWithRotate: false,
        attributionControl: { compact: true },
      });
      map.current = view;
      view.touchZoomRotate.disableRotation();
      view.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");
      view.addControl(new maplibre.FullscreenControl({ container: box.current.parentElement }), "top-right");
      const dot = document.createElement("span");
      dot.className = "place-map__origin";
      marker.current = new maplibre.Marker({ element: dot }).setLngLat(toPosition(latest.current.origin)).addTo(view);

      view.on("load", async () => {
        await addPins(view);
        if (!active) return;
        addPlaceLayers(view, toGeoJson(latest.current.items));
        setStatus("ready");
      });
      view.on("click", (event) => {
        const hits = view.getLayer("pins") ? view.queryRenderedFeatures(event.point, { layers: ["pins", "groups"] }) : [];
        // Places in one building share a spot, so each click shows the next one.
        const current = hits.findIndex(({ properties }) => properties.key === latest.current.selected?.key);
        const hit = hits[(current + 1) % hits.length];
        if (!hit) latest.current.onSelect("");
        else if (hit.layer.id === "pins") latest.current.onSelect(hit.properties.key);
        else {
          view
            .getSource("places")
            .getClusterExpansionZoom(hit.properties.cluster_id)
            .then((zoom) => view.easeTo({ center: hit.geometry.coordinates, zoom: zoom + 0.5 }));
        }
      });
      ["pins", "groups"].forEach((layer) => {
        view.on("mouseenter", layer, () => (view.getCanvas().style.cursor = "pointer"));
        view.on("mouseleave", layer, () => (view.getCanvas().style.cursor = ""));
      });
      // Only when a person moves it, not when the page does.
      view.on("moveend", (event) => event.originalEvent && latest.current.onMove(view.getCenter()));
    };
    start().catch(() => active && setStatus("failed"));
    return () => {
      active = false;
      map.current?.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    if (isReady) map.current.getSource("places").setData(toGeoJson(items));
  }, [isReady, items]);

  // A new starting point: show it together with the places closest to it.
  const hasItems = items.length > 0;
  useEffect(() => {
    if (!isReady) return;
    marker.current.setLngLat(toPosition(origin));
    marker.current.getElement().classList.toggle("place-map__origin--me", Boolean(origin.isMe));
    const closest = latest.current.items.slice(0, IN_VIEW).filter(({ km }) => km < 20);
    if (closest.length === 0) {
      map.current.jumpTo({ center: toPosition(origin), zoom: START_ZOOM - 3 });
      return;
    }
    // The same distance on every side keeps the starting point in the middle.
    const reach = Math.max(...closest.map(({ coords }) => distanceKm(origin, coords)), 0.3);
    const dLat = reach / 111;
    const dLng = dLat / Math.cos((origin.lat * Math.PI) / 180);
    map.current.fitBounds(
      [[origin.lng - dLng, origin.lat - dLat], [origin.lng + dLng, origin.lat + dLat]],
      { padding: 36, maxZoom: 15.5, duration: 600 }
    );
  }, [isReady, hasItems, origin]);

  const selectedKey = selected?.key;
  useEffect(() => {
    if (!isReady) return;
    markSelected(map.current, selectedKey);
    if (selected) {
      // The credit folds into its button, as it does when the map is dragged.
      box.current.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
      map.current.easeTo({ center: toPosition(selected.coords), zoom: Math.max(map.current.getZoom(), 15.2), offset: ABOVE_CARD });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady, selectedKey]);

  return (
    <div className="place-map">
      <div ref={box} className="place-map__canvas" />
      {status === "loading" && <p className="place-map__note" role="status">{t("Loading the map…")}</p>}
      {status === "failed" && (
        <p className="place-map__note" role="alert">
          {t("The map didn't load. The list still has every place.")}
        </p>
      )}
      {children}
    </div>
  );
};

export default PlaceMap;
