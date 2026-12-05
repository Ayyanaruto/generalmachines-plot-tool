import { area } from "@turf/turf";
import type { EnvelopeResult } from "../../geometry/types";
import { FLOOR_TO_FLOOR_HEIGHT_M, type BuildingType } from "../../zoning/types";
import type { MassingDesign, MassingLevel } from "../types";

/**
 * Fills the envelope footprint (following its stepped bands, if any) at as
 * many floors as fit under the zone's FAR cap. Maximizes FAR utilization and
 * passes setback/height by construction (it's built directly from the
 * envelope) — but may legitimately fail the OSR check if the envelope's
 * setback-only open space is below the zone minimum. That's a real,
 * informative result for the checklist to surface, not a bug to hide.
 */
export function generateUniformSlab(envelope: EnvelopeResult, buildingType: BuildingType): MassingDesign {
  const floorToFloor = FLOOR_TO_FLOOR_HEIGHT_M[buildingType];
  const levels: MassingLevel[] = [];

  if (envelope.levels.length === 0) {
    return { id: "uniform-slab", label: "Uniform Slab", description: "", levels: [] };
  }

  const level0AreaSqm = area(envelope.levels[0].footprint);
  const maxFloorsByFAR = level0AreaSqm > 0 ? Math.floor(envelope.maxGFASqm / level0AreaSqm) : 0;
  let remainingFloors = Math.max(0, Math.min(envelope.maxFloors, maxFloorsByFAR));

  for (const band of envelope.levels) {
    if (remainingFloors <= 0) break;
    const bandHeightM = band.topElevationM - band.baseElevationM;
    const bandFloorCapacity = Math.max(1, Math.round(bandHeightM / floorToFloor));
    const floorsHere = Math.min(remainingFloors, bandFloorCapacity);
    levels.push({
      footprint: band.footprint,
      baseElevationM: band.baseElevationM,
      topElevationM: band.baseElevationM + floorsHere * floorToFloor,
      floorCount: floorsHere,
    });
    remainingFloors -= floorsHere;
  }

  return {
    id: "uniform-slab",
    label: "Uniform Slab",
    description: "Fills the buildable envelope at maximum FAR utilization.",
    levels,
  };
}
