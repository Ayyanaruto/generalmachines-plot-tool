import { area, centroid } from "@turf/turf";
import type { Feature, FeatureCollection, LineString, Polygon } from "geojson";
import { FLOOR_TO_FLOOR_HEIGHT_M, type BuildingType, type ZoneRule } from "../zoning/types";
import { computeEdgeSetbacks, computeMaxHeightM } from "./frontageSetbacks";
import type { RoadProperties } from "./roadFrontage";
import { erodeByPerEdgeSetback } from "./setback";
import { projectPolygon, unprojectPolygon, type LocalOrigin } from "./jstsAdapter";
import type { EnvelopeLevel, EnvelopeResult } from "./types";

export function plotOrigin(plot: Feature<Polygon>): LocalOrigin {
  const c = centroid(plot);
  return { lon: c.geometry.coordinates[0], lat: c.geometry.coordinates[1] };
}

export function computeEnvelope(
  plot: Feature<Polygon>,
  zone: ZoneRule,
  buildingType: BuildingType,
  roads: FeatureCollection<LineString, RoadProperties>,
): EnvelopeResult {
  const plotAreaSqm = area(plot);
  const { baseSetbacksM, frontageEdgeCount, widestFrontageRoadWidthM } = computeEdgeSetbacks(plot, zone, roads);
  const maxHeightM = computeMaxHeightM(zone, widestFrontageRoadWidthM);

  const origin = plotOrigin(plot);
  const projectedPlot = projectPolygon(plot, origin);

  const sortedTiers = [...zone.heightSetbackTiers].sort((a, b) => a.minHeightM - b.minHeightM);
  const bandStarts = [0, ...sortedTiers.map((t) => t.minHeightM)].filter((h) => h < maxHeightM);

  const levels: EnvelopeLevel[] = [];
  let cumulativeAdditional = 0;
  for (let bandIdx = 0; bandIdx < bandStarts.length; bandIdx++) {
    const baseElevationM = bandStarts[bandIdx];
    const topElevationM = bandIdx + 1 < bandStarts.length ? bandStarts[bandIdx + 1] : maxHeightM;
    if (bandIdx > 0) cumulativeAdditional += sortedTiers[bandIdx - 1].additionalSideRearSetbackM;

    const bandSetbacks = baseSetbacksM.map((s) => s + cumulativeAdditional);
    const erodedMeters = erodeByPerEdgeSetback(projectedPlot, bandSetbacks);
    if (!erodedMeters) break; // higher bands have >= setback, so they'd erode away too

    const footprint = unprojectPolygon(erodedMeters, origin);
    levels.push({
      footprint: { type: "Feature", properties: {}, geometry: footprint },
      baseElevationM,
      topElevationM,
    });
  }

  const maxFloors = Number.isFinite(maxHeightM)
    ? Math.floor(maxHeightM / FLOOR_TO_FLOOR_HEIGHT_M[buildingType])
    : 0;

  return {
    status: levels.length > 0 ? "ok" : "no-buildable-area",
    plotAreaSqm,
    levels,
    maxHeightM,
    maxFloors,
    maxGFASqm: zone.far * plotAreaSqm,
    minOpenSpaceSqm: (zone.osrPercent / 100) * plotAreaSqm,
    frontageEdgeCount,
  };
}
