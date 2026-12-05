import type { Feature, FeatureCollection, Polygon } from "geojson";
import type { BuildingProperties } from "./corridorBuildings.types";

export type { BuildingProperties };

/**
 * PLACEHOLDER DATA — see the header comment in corridorRoads.ts for why (the
 * real `npm run fetch-osm-data` Overpass pipeline couldn't reach a working
 * endpoint from this build environment). Replace via that script before
 * final submission. These are small rectangular stand-ins near each
 * research-verified zone point, just enough real-feeling 3D context to
 * demo the envelope/massing rendering sitting among "real" surrounding mass.
 */
function rectBuilding(
  centerLon: number,
  centerLat: number,
  halfWidthDeg: number,
  halfHeightDeg: number,
  heightM: number,
  heightSource: BuildingProperties["heightSource"],
): Feature<Polygon, BuildingProperties> {
  return {
    type: "Feature",
    properties: { heightM, heightSource },
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [centerLon - halfWidthDeg, centerLat - halfHeightDeg],
          [centerLon + halfWidthDeg, centerLat - halfHeightDeg],
          [centerLon + halfWidthDeg, centerLat + halfHeightDeg],
          [centerLon - halfWidthDeg, centerLat + halfHeightDeg],
          [centerLon - halfWidthDeg, centerLat - halfHeightDeg],
        ],
      ],
    },
  };
}

export const CORRIDOR_BUILDINGS: FeatureCollection<Polygon, BuildingProperties> = {
  type: "FeatureCollection",
  features: [
    // Ekkamai/Phra Khanong (Y.7) — denser, taller.
    rectBuilding(100.6005, 13.7205, 0.0003, 0.00025, 32, "tag"),
    rectBuilding(100.5995, 13.7195, 0.00025, 0.0002, 19.8, "levels"),
    rectBuilding(100.601, 13.719, 0.0002, 0.0002, 9, "default"),
    // ย.5-18 near Hua Mak
    rectBuilding(100.6145, 13.7495, 0.0002, 0.0002, 9.9, "levels"),
    rectBuilding(100.6155, 13.7505, 0.00018, 0.00018, 9, "default"),
    // ย.5-20
    rectBuilding(100.6395, 13.7295, 0.0002, 0.0002, 9, "default"),
    // ย.5-21
    rectBuilding(100.6545, 13.7345, 0.0002, 0.0002, 13.2, "levels"),
    // Bang Kapi (Y.6)
    rectBuilding(100.6535, 13.7592, 0.00025, 0.0002, 16.5, "levels"),
    rectBuilding(100.6545, 13.7602, 0.0002, 0.0002, 9, "default"),
  ],
};
