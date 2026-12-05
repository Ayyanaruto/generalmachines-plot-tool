import { circle } from "@turf/turf";
import type { Feature, FeatureCollection, Polygon } from "geojson";
import type { ZoneId } from "../zoning/types";

/**
 * Hand-built "verified zone match" markers from the research phase — NOT real
 * cadastral zone boundary polygons (BumiAtlas returns point-level zone lookups,
 * not boundary geometry, without further per-parcel calls we didn't make).
 * Each entry is a confirmed real coordinate where the BumiAtlas thailand-zoning
 * MCP server returned this exact zone + FAR/OSR. We represent "verified in this
 * vicinity" as a 150m-radius circle around that point — a deliberate, disclosed
 * simplification, not a claim of exact parcel boundaries.
 */
const VERIFIED_POINTS: { zone: ZoneId; label: string; lon: number; lat: number }[] = [
  { zone: "Y.5", label: "ย.5-18 near Hua Mak", lon: 100.615, lat: 13.75 },
  { zone: "Y.5", label: "ย.5-20", lon: 100.64, lat: 13.73 },
  { zone: "Y.5", label: "ย.5-21", lon: 100.655, lat: 13.735 },
  { zone: "Y.6", label: "ย.6-21, Bang Kapi", lon: 100.65391, lat: 13.75958 },
  { zone: "Y.7", label: "ย.7-17, Ekkamai/Phra Khanong", lon: 100.6, lat: 13.72 },
];

const VERIFIED_RADIUS_KM = 0.15;

export interface ZoneBoundaryFeature extends Feature<Polygon> {
  properties: { zone: ZoneId; label: string };
}

export const ZONE_BOUNDARIES: FeatureCollection<Polygon> = {
  type: "FeatureCollection",
  features: VERIFIED_POINTS.map(
    (p) =>
      circle([p.lon, p.lat], VERIFIED_RADIUS_KM, {
        units: "kilometers",
        properties: { zone: p.zone, label: p.label },
      }) as ZoneBoundaryFeature,
  ),
};
