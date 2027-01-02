import React, { useEffect, useRef, useState } from "react";
import { loadMap } from "../find/mapStyle";
import { t } from "../../lib/i18n";
import { MAP_WORDS } from "../../lib/mapWords";

// How far the line is drawn. On a street map it is as good as straight.
const REACH_KM = 40;

const ahead = ({ lat, lng }, bearing, km) => {
  const angle = (bearing * Math.PI) / 180;
  const dLat = (Math.cos(angle) * km) / 111.2;
  const dLng = (Math.sin(angle) * km) / (111.2 * Math.cos((lat * Math.PI) / 180));
  return [lng + dLng, lat + dLat];
};

// The streets around one point, with a line towards Makkah.
const QiblaMap = ({ origin, bearing }) => {
  const box = useRef(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;
    let map;
    setStatus("loading");
    loadMap()
      .then(({ maplibre, style }) => {
        if (!active) return;
        map = new maplibre.Map({
          container: box.current,
          style,
          center: [origin.lng, origin.lat],
          zoom: 15.5,
          maxZoom: 18,
          cooperativeGestures: true,
          locale: MAP_WORDS,
          dragRotate: false,
          pitchWithRotate: false,
          attributionControl: { compact: true },
        });
        map.touchZoomRotate.disableRotation();
        map.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");
        const dot = document.createElement("span");
        dot.className = origin.isMe ? "place-map__origin place-map__origin--me" : "place-map__origin";
        new maplibre.Marker({ element: dot }).setLngLat([origin.lng, origin.lat]).addTo(map);
        map.on("load", () => {
          map.addSource("qibla", {
            type: "geojson",
            data: {
              type: "Feature",
              properties: {},
              geometry: { type: "LineString", coordinates: [[origin.lng, origin.lat], ahead(origin, bearing, REACH_KM)] },
            },
          });
          const layout = { "line-cap": "round" };
          map.addLayer({ id: "qibla-edge", type: "line", source: "qibla", layout, paint: { "line-color": "#fff", "line-width": 9 } });
          map.addLayer({ id: "qibla", type: "line", source: "qibla", layout, paint: { "line-color": "#17633a", "line-width": 5 } });
          if (active) setStatus("ready");
        });
      })
      .catch(() => active && setStatus("failed"));
    return () => {
      active = false;
      map?.remove();
    };
  }, [origin, bearing]);

  return (
    <div className="place-map qibla-map">
      <div ref={box} className="place-map__canvas" role="region" aria-label={t("Street map with a line towards Makkah from {name}", { name: origin.name })} />
      {status === "loading" && <p className="place-map__note" role="status">{t("Loading the map…")}</p>}
      {status === "failed" && <p className="place-map__note" role="alert">{t("The map didn't load. The direction above is still right.")}</p>}
    </div>
  );
};

export default QiblaMap;
