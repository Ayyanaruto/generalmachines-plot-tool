import { bbox, bboxPolygon, booleanIntersects, midpoint, pointToLineDistance, point } from "@turf/turf";
import type { Feature, FeatureCollection, LineString, Polygon } from "geojson";

export interface RoadProperties {
  highway: string;
  roadWidthM: number;
}

export type RoadFeature = Feature<LineString, RoadProperties>;

export interface RoadFrontageEdge {
  edgeIndex: number;
  roadWidthM: number;
  road: RoadFeature;
}

const FRONTAGE_DISTANCE_THRESHOLD_KM = 0.025; // 25m

/**
 * For each edge of the plot's exterior ring, finds the nearest road within
 * the frontage threshold and returns it as a frontage edge. Edges with no
 * nearby road are omitted (treated as side/rear in the caller).
 */
export function classifyFrontageEdges(
  plot: Feature<Polygon>,
  roads: FeatureCollection<LineString, RoadProperties>,
): RoadFrontageEdge[] {
  // Pre-filter to a small bbox around the plot (+~60m) before any distance math.
  const plotBbox = bbox(plot);
  const searchArea = bboxPolygon([
    plotBbox[0] - 0.0006,
    plotBbox[1] - 0.0006,
    plotBbox[2] + 0.0006,
    plotBbox[3] + 0.0006,
  ]);
  const candidates = roads.features.filter((r) => booleanIntersects(r, searchArea));
  if (candidates.length === 0) return [];

  const ring = plot.geometry.coordinates[0];
  const edges: RoadFrontageEdge[] = [];

  for (let i = 0; i < ring.length - 1; i++) {
    const mid = midpoint(point(ring[i]), point(ring[i + 1]));
    let nearest: { road: RoadFeature; distanceKm: number } | null = null;
    for (const road of candidates) {
      const d = pointToLineDistance(mid, road, { units: "kilometers" });
      if (!nearest || d < nearest.distanceKm) nearest = { road, distanceKm: d };
    }
    if (nearest && nearest.distanceKm <= FRONTAGE_DISTANCE_THRESHOLD_KM) {
      edges.push({ edgeIndex: i, roadWidthM: nearest.road.properties.roadWidthM, road: nearest.road });
    }
  }

  return edges;
}
