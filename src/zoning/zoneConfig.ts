import type { ZoneRule, ZoneId } from "./types";

/**
 * FAR and OSR below are verified real values (confirmed via the BumiAtlas
 * thailand-zoning MCP server against multiple real parcels per zone during
 * the research phase — see project memory for exact coordinates/zone ids).
 *
 * roadSetbackTiers / baseSideRearSetbackM / heightSetbackTiers / maxHeightM /
 * maxHeightToRoadWidthRatio are APPROXIMATE: they were NOT independently
 * re-verified against a primary BMA setback schedule for this build (time-boxed
 * decision, disclosed in the submission write-up). They model the general shape
 * of Bangkok medium-density residential setback rules — front setback scaling
 * with road frontage width, a flat side/rear minimum, and a height-triggered
 * additional step-back — using plausible round numbers rather than a cited table.
 * All three zones share the same rule *structure*; only FAR/OSR differ, which
 * matches how this zone family is actually structured in the BMA plan.
 */
const SHARED_ROAD_SETBACK_TIERS = [
  { minRoadWidthM: 0, maxRoadWidthM: 10, frontSetbackM: 3 },
  { minRoadWidthM: 10, maxRoadWidthM: 20, frontSetbackM: 6 },
  { minRoadWidthM: 20, maxRoadWidthM: null, frontSetbackM: 10 },
];

const SHARED_HEIGHT_SETBACK_TIERS = [
  { minHeightM: 15, additionalSideRearSetbackM: 3 },
  { minHeightM: 23, additionalSideRearSetbackM: 3 },
];

export const ZONE_RULES: Record<ZoneId, ZoneRule> = {
  "Y.5": {
    id: "Y.5",
    label: "Y.5 — Medium-density residential",
    far: 4.0,
    osrPercent: 7.5,
    maxHeightM: null,
    maxHeightToRoadWidthRatio: 2.0,
    roadSetbackTiers: SHARED_ROAD_SETBACK_TIERS,
    baseSideRearSetbackM: 3,
    heightSetbackTiers: SHARED_HEIGHT_SETBACK_TIERS,
  },
  "Y.6": {
    id: "Y.6",
    label: "Y.6 — Medium-density residential",
    far: 4.5,
    osrPercent: 6.5,
    maxHeightM: null,
    maxHeightToRoadWidthRatio: 2.0,
    roadSetbackTiers: SHARED_ROAD_SETBACK_TIERS,
    baseSideRearSetbackM: 3,
    heightSetbackTiers: SHARED_HEIGHT_SETBACK_TIERS,
  },
  "Y.7": {
    id: "Y.7",
    label: "Y.7 — Medium-density residential",
    far: 5.0,
    osrPercent: 6.0,
    maxHeightM: null,
    maxHeightToRoadWidthRatio: 2.0,
    roadSetbackTiers: SHARED_ROAD_SETBACK_TIERS,
    baseSideRearSetbackM: 3,
    heightSetbackTiers: SHARED_HEIGHT_SETBACK_TIERS,
  },
};

export const ZONE_IDS: ZoneId[] = ["Y.5", "Y.6", "Y.7"];
