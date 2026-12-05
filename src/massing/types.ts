import type { Feature, Polygon } from "geojson";

export type MassingStrategyId = "uniform-slab" | "podium-tower";

export interface MassingLevel {
  footprint: Feature<Polygon>;
  baseElevationM: number;
  topElevationM: number;
  floorCount: number;
}

export interface MassingDesign {
  id: MassingStrategyId;
  label: string;
  description: string;
  levels: MassingLevel[];
}

export interface ValidationCheck<T> {
  pass: boolean;
  detail: T;
}

export interface ValidationResult {
  far: ValidationCheck<{ requiredMax: number; actualGFASqm: number; actualFAR: number }>;
  osr: ValidationCheck<{ requiredSqm: number; actualSqm: number }>;
  setback: ValidationCheck<{ violatingLevelIndexes: number[] }>;
  height: ValidationCheck<{ maxAllowedM: number; actualM: number }>;
  overallPass: boolean;
}
