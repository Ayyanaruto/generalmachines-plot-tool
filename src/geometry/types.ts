import type { Feature, Polygon } from "geojson";

export interface EnvelopeLevel {
  footprint: Feature<Polygon>;
  baseElevationM: number;
  topElevationM: number;
}

export type EnvelopeStatus = "ok" | "no-buildable-area" | "invalid-geometry";

export interface EnvelopeResult {
  status: EnvelopeStatus;
  plotAreaSqm: number;
  levels: EnvelopeLevel[];
  maxHeightM: number;
  maxFloors: number;
  maxGFASqm: number;
  minOpenSpaceSqm: number;
  frontageEdgeCount: number;
}
