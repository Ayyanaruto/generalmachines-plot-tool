export type ZoneId = "Y.5" | "Y.6" | "Y.7";

export type BuildingType =
  | "low-rise-residential"
  | "mid-rise-residential"
  | "high-rise-residential";

export interface RoadSetbackTier {
  /** Inclusive lower bound, meters. */
  minRoadWidthM: number;
  /** Exclusive upper bound, meters; null = unbounded. */
  maxRoadWidthM: number | null;
  frontSetbackM: number;
}

export interface HeightSetbackTier {
  /** Elevation (meters above grade) at which this extra step-back kicks in. */
  minHeightM: number;
  /** Additional setback (on top of the base side/rear setback) above minHeightM. */
  additionalSideRearSetbackM: number;
}

export interface ZoneRule {
  id: ZoneId;
  label: string;
  /** Floor Area Ratio cap: max GFA = far * plotArea. Verified against real BMA zoning data. */
  far: number;
  /** Open Space Ratio minimum, as a percent of plot area. Verified against real BMA zoning data. */
  osrPercent: number;
  /**
   * Absolute height cap in meters, if the zone has one. APPROXIMATE for this build —
   * see roadSetbackTiers/heightSetbackTiers note below.
   */
  maxHeightM: number | null;
  /**
   * Alternative height cap expressed as a multiple of the widest frontage road width
   * (a common proxy for fire-access-driven height limits). Used together with maxHeightM
   * (the tighter of the two applies) when both are non-null.
   */
  maxHeightToRoadWidthRatio: number | null;
  /**
   * APPROXIMATE — not independently re-verified like far/osrPercent. Modeled on the
   * general BMA medium-density residential pattern (front setback scales with road
   * width). See src/zoning/zoneConfig.ts header comment and the submission write-up.
   */
  roadSetbackTiers: RoadSetbackTier[];
  /** APPROXIMATE, same caveat as roadSetbackTiers. */
  baseSideRearSetbackM: number;
  /** APPROXIMATE, same caveat as roadSetbackTiers. */
  heightSetbackTiers: HeightSetbackTier[];
}

export type LocationStatus =
  | { status: "outside-corridor" }
  | { status: "in-corridor"; verifiedZoneMatch: ZoneId | null };

export const FLOOR_TO_FLOOR_HEIGHT_M: Record<BuildingType, number> = {
  "low-rise-residential": 3.2,
  "mid-rise-residential": 3.3,
  "high-rise-residential": 3.4,
};

export const BUILDING_TYPE_LABELS: Record<BuildingType, string> = {
  "low-rise-residential": "Low-rise residential (≤2 floors)",
  "mid-rise-residential": "Mid-rise residential (≤8 floors)",
  "high-rise-residential": "High-rise residential (>8 floors)",
};
