import type { Feature, FeatureCollection, LineString, Polygon } from "geojson";
import { computeEdgeSetbacks } from "../geometry/frontageSetbacks";
import type { RoadProperties } from "../geometry/roadFrontage";
import type { EnvelopeResult } from "../geometry/types";
import type { BuildingType, ZoneRule } from "../zoning/types";
import { generatePodiumTower } from "./strategies/podiumTower";
import { generateUniformSlab } from "./strategies/uniformSlab";
import type { MassingDesign } from "./types";

export function generateMassings(
  plot: Feature<Polygon>,
  zone: ZoneRule,
  buildingType: BuildingType,
  envelope: EnvelopeResult,
  roads: FeatureCollection<LineString, RoadProperties>,
): MassingDesign[] {
  if (envelope.status !== "ok") return [];

  const { baseSetbacksM } = computeEdgeSetbacks(plot, zone, roads);

  return [
    generateUniformSlab(envelope, buildingType),
    generatePodiumTower(plot, envelope, baseSetbacksM, buildingType),
  ];
}
