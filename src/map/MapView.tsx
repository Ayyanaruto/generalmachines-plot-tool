import { Map as MapLibreMap, NavigationControl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";
import { useEffect, useRef, useState } from "react";
import { CORRIDOR_MAP_CENTER, CORRIDOR_MAP_ZOOM } from "../data/corridor-bbox";
import { useAppStore } from "../state/appStore";
import { useDrawControl } from "./draw/useDrawControl";
import { BASEMAP_STYLE_URL } from "./basemapStyle";
import { ensureLayers, updateEnvelopeLayer, updateMassingLayer } from "./mapLayers";

export function MapView() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);

  const envelope = useAppStore((s) => s.envelope);
  const massings = useAppStore((s) => s.massings);
  const validations = useAppStore((s) => s.validations);
  const activeMassingIndex = useAppStore((s) => s.activeMassingIndex);

  useEffect(() => {
    if (!containerRef.current) return;

    const instance = new MapLibreMap({
      container: containerRef.current,
      style: BASEMAP_STYLE_URL,
      center: CORRIDOR_MAP_CENTER,
      zoom: CORRIDOR_MAP_ZOOM,
      pitch: 55,
      bearing: -15,
    });
    instance.addControl(new NavigationControl({ visualizePitch: true }), "top-right");

    instance.on("load", () => {
      ensureLayers(instance);
      setMap(instance);
    });

    return () => {
      instance.remove();
    };
  }, []);

  useDrawControl(map);

  useEffect(() => {
    if (!map) return;
    updateEnvelopeLayer(map, envelope);
  }, [map, envelope]);

  useEffect(() => {
    if (!map) return;
    updateMassingLayer(map, massings[activeMassingIndex] ?? null, validations[activeMassingIndex] ?? null);
  }, [map, massings, validations, activeMassingIndex]);

  return <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />;
}
