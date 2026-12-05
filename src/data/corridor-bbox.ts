import type { Feature, Polygon } from "geojson";

/**
 * Ekkamai–Bang Kapi corridor, eastern Bangkok — the only area scoped for this
 * tool, chosen because verified real-world examples of all three supported
 * zones (Y.5, Y.6, Y.7) were found within it. Covers Ekkamai/Phra Khanong
 * (Y.7, densest, SW end) through a Y.5 buffer band out to Bang Kapi (Y.6, NE end).
 */
export const CORRIDOR_BBOX = {
  minLat: 13.7,
  minLon: 100.59,
  maxLat: 13.77,
  maxLon: 100.665,
} as const;

export const CORRIDOR_BBOX_POLYGON: Feature<Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [CORRIDOR_BBOX.minLon, CORRIDOR_BBOX.minLat],
        [CORRIDOR_BBOX.maxLon, CORRIDOR_BBOX.minLat],
        [CORRIDOR_BBOX.maxLon, CORRIDOR_BBOX.maxLat],
        [CORRIDOR_BBOX.minLon, CORRIDOR_BBOX.maxLat],
        [CORRIDOR_BBOX.minLon, CORRIDOR_BBOX.minLat],
      ],
    ],
  },
};

/** Overpass QL bbox order is (south, west, north, east). */
export const OVERPASS_BBOX = `${CORRIDOR_BBOX.minLat},${CORRIDOR_BBOX.minLon},${CORRIDOR_BBOX.maxLat},${CORRIDOR_BBOX.maxLon}`;

/** Map center/zoom used to frame the corridor on initial load. */
export const CORRIDOR_MAP_CENTER: [number, number] = [100.627, 13.735];
export const CORRIDOR_MAP_ZOOM = 13;
