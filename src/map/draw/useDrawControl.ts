import MapboxDraw from "@mapbox/mapbox-gl-draw";
import { bbox } from "@turf/turf";
import type { Feature, Polygon } from "geojson";
import type { Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useRef } from "react";
import { useAppStore } from "../../state/appStore";

/**
 * Wires up mapbox-gl-draw's polygon tool on a MapLibre map (works via the
 * 'mapbox-gl' -> 'maplibre-gl' alias in vite.config.ts) and pushes drawn/
 * edited/deleted plots into the app store, which debounces and runs the
 * zoning/envelope/massing recompute pipeline.
 */
export function useDrawControl(map: MapLibreMap | null) {
  const drawRef = useRef<MapboxDraw | null>(null);
  const setPlotPolygon = useAppStore((s) => s.setPlotPolygon);

  useEffect(() => {
    if (!map) return;

    const draw = new MapboxDraw({
      displayControlsDefault: false,
      controls: { polygon: true, trash: true },
    });
    drawRef.current = draw;
    // mapbox-gl-draw's IControl/event typings target mapbox-gl's API surface;
    // it's structurally compatible with maplibre-gl (that's the whole point
    // of the alias in vite.config.ts) but not nominally, and its custom
    // "draw.*" events aren't part of MapLibreMap's typed event map.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const untypedMap = map as any;
    untypedMap.addControl(draw);

    const syncFromDraw = () => {
      const all = draw.getAll();
      const first = all.features[0];
      if (first && first.geometry.type === "Polygon") {
        setPlotPolygon(first as Feature<Polygon>);
      } else {
        setPlotPolygon(null);
      }
    };

    // Only on initial completion, not on every vertex edit — fitting the
    // camera mid-drag would be disorienting. This is what lets someone draw
    // a rough shape while zoomed out at the corridor level and land on a
    // proper close-up of it afterward.
    const handleCreate = () => {
      syncFromDraw();
      const all = draw.getAll();
      const first = all.features[0];
      if (first && first.geometry.type === "Polygon") {
        const [minX, minY, maxX, maxY] = bbox(first);
        map.fitBounds(
          [
            [minX, minY],
            [maxX, maxY],
          ],
          { padding: 120, maxZoom: 18, duration: 800 },
        );
      }
    };

    untypedMap.on("draw.create", handleCreate);
    untypedMap.on("draw.update", syncFromDraw);
    untypedMap.on("draw.delete", syncFromDraw);

    return () => {
      untypedMap.off("draw.create", handleCreate);
      untypedMap.off("draw.update", syncFromDraw);
      untypedMap.off("draw.delete", syncFromDraw);
      untypedMap.removeControl(draw);
    };
  }, [map, setPlotPolygon]);
}
