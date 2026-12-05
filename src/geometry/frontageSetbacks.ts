import type { Feature, FeatureCollection, LineString, Polygon } from "geojson";
import type { ZoneRule } from "../zoning/types";
import { classifyFrontageEdges, type RoadProperties } from "./roadFrontage";

/** Used when a plot edge has no detected road frontage within the corridor's road bundle. */
const FALLBACK_SERVICE_ROAD_WIDTH_M = 6;

function lookupFrontSetback(zone: ZoneRule, roadWidthM: number): number {
  const tier = zone.roadSetbackTiers.find(
    (t) => roadWidthM >= t.minRoadWidthM && (t.maxRoadWidthM === null || roadWidthM < t.maxRoadWidthM),
  );
  return tier?.frontSetbackM ?? zone.baseSideRearSetbackM;
}

export interface EdgeSetbackResult {
  /** One base (ground-level) setback distance per exterior-ring edge. */
  baseSetbacksM: number[];
  frontageEdgeCount: number;
  widestFrontageRoadWidthM: number;
}

export function computeEdgeSetbacks(
  plot: Feature<Polygon>,
  zone: ZoneRule,
  roads: FeatureCollection<LineString, RoadProperties>,
): EdgeSetbackResult {
  const ring = plot.geometry.coordinates[0];
  const edgeCount = ring.length - 1;

  const frontageEdges = classifyFrontageEdges(plot, roads);
  const frontageByEdgeIndex = new Map(frontageEdges.map((f) => [f.edgeIndex, f.roadWidthM]));

  const baseSetbacksM: number[] = [];
  for (let i = 0; i < edgeCount; i++) {
    const frontageWidth = frontageByEdgeIndex.get(i);
    baseSetbacksM.push(
      frontageWidth !== undefined ? lookupFrontSetback(zone, frontageWidth) : zone.baseSideRearSetbackM,
    );
  }

  return {
    baseSetbacksM,
    frontageEdgeCount: frontageEdges.length,
    widestFrontageRoadWidthM:
      frontageEdges.length > 0
        ? Math.max(...frontageEdges.map((f) => f.roadWidthM))
        : FALLBACK_SERVICE_ROAD_WIDTH_M,
  };
}

export function computeMaxHeightM(zone: ZoneRule, widestFrontageRoadWidthM: number): number {
  const candidates: number[] = [];
  if (zone.maxHeightM !== null) candidates.push(zone.maxHeightM);
  if (zone.maxHeightToRoadWidthRatio !== null) {
    candidates.push(zone.maxHeightToRoadWidthRatio * widestFrontageRoadWidthM);
  }
  return candidates.length > 0 ? Math.min(...candidates) : Infinity;
}
