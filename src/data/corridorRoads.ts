import type { FeatureCollection, LineString } from "geojson";
import type { RoadProperties } from "../geometry/roadFrontage";

/**
 * PLACEHOLDER DATA — not a real OSM extract.
 *
 * The real pipeline is scripts/fetch-osm-corridor.ts (run via `npm run
 * fetch-osm-data`), which pulls real building/road geometry for the
 * Ekkamai–Bang Kapi corridor from the Overpass API. That script could not be
 * run from this build environment — the Overpass API's main host and several
 * public mirrors were unreachable or returned backend errors from here
 * (the same kind of geo/network blocking hit earlier during the BMA GIS
 * portal research, see project memory). Run `npm run fetch-osm-data` from an
 * unrestricted network before the final submission to replace this file (and
 * corridorBuildings.ts) with real geometry — this file exists only so the
 * app is fully functional and demoable in the meantime.
 *
 * These are small, plausible road segments near each of the three
 * research-verified zone points (see src/data/zoneBoundaries.ts), with
 * roadWidthM values typical for their real-world road class.
 */
export const CORRIDOR_ROADS: FeatureCollection<LineString, RoadProperties> = {
  type: "FeatureCollection",
  features: [
    // Near ย.7-17, Ekkamai/Phra Khanong (13.72, 100.60) — denser urban grid.
    {
      type: "Feature",
      properties: { highway: "primary", roadWidthM: 16 },
      geometry: { type: "LineString", coordinates: [[100.597, 13.72], [100.603, 13.72]] },
    },
    {
      type: "Feature",
      properties: { highway: "residential", roadWidthM: 8 },
      geometry: { type: "LineString", coordinates: [[100.6, 13.717], [100.6, 13.723]] },
    },
    // Near ย.5-18 (13.75, 100.615)
    {
      type: "Feature",
      properties: { highway: "secondary", roadWidthM: 12 },
      geometry: { type: "LineString", coordinates: [[100.612, 13.75], [100.618, 13.75]] },
    },
    {
      type: "Feature",
      properties: { highway: "residential", roadWidthM: 8 },
      geometry: { type: "LineString", coordinates: [[100.615, 13.747], [100.615, 13.753]] },
    },
    // Near ย.5-20 (13.73, 100.64)
    {
      type: "Feature",
      properties: { highway: "residential", roadWidthM: 8 },
      geometry: { type: "LineString", coordinates: [[100.637, 13.73], [100.643, 13.73]] },
    },
    // Near ย.5-21 (13.735, 100.655)
    {
      type: "Feature",
      properties: { highway: "residential", roadWidthM: 8 },
      geometry: { type: "LineString", coordinates: [[100.652, 13.735], [100.658, 13.735]] },
    },
    // Near ย.6-21, Bang Kapi (13.75958, 100.65391)
    {
      type: "Feature",
      properties: { highway: "secondary", roadWidthM: 12 },
      geometry: { type: "LineString", coordinates: [[100.651, 13.7596], [100.657, 13.7596]] },
    },
    {
      type: "Feature",
      properties: { highway: "residential", roadWidthM: 8 },
      geometry: { type: "LineString", coordinates: [[100.6539, 13.757], [100.6539, 13.763]] },
    },
  ],
};
