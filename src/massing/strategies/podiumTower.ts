import type { Feature, Polygon } from "geojson";
import { findErosionForTargetArea } from "../../geometry/erosionSearch";
import { plotOrigin } from "../../geometry/envelope";
import { projectPolygon, unprojectPolygon } from "../../geometry/jstsAdapter";
import type { EnvelopeResult } from "../../geometry/types";
import { FLOOR_TO_FLOOR_HEIGHT_M, type BuildingType } from "../../zoning/types";
import type { MassingDesign, MassingLevel } from "../types";

const PODIUM_FLOORS_BY_TYPE: Record<BuildingType, number> = {
  "low-rise-residential": 2,
  "mid-rise-residential": 4,
  "high-rise-residential": 5,
};

const TOWER_MAX_FOOTPRINT_FRACTION_OF_PODIUM = 0.7;

/**
 * Shrinks the ground footprint until it satisfies the zone's OSR minimum at
 * grade, then stacks a smaller tower on top to burn the remaining FAR budget
 * within the remaining height budget. A genuine trade-off (height for open
 * space), not a toy variant of the uniform slab.
 */
export function generatePodiumTower(
  plot: Feature<Polygon>,
  envelope: EnvelopeResult,
  baseSetbacksM: number[],
  buildingType: BuildingType,
): MassingDesign {
  if (envelope.levels.length === 0) {
    return { id: "podium-tower", label: "Podium + Tower", description: "", levels: [] };
  }

  const floorToFloor = FLOOR_TO_FLOOR_HEIGHT_M[buildingType];
  const origin = plotOrigin(plot);
  const projectedPlot = projectPolygon(plot, origin);

  const podiumTargetAreaSqm = Math.max(0, envelope.plotAreaSqm - envelope.minOpenSpaceSqm);
  const podiumSearch = findErosionForTargetArea(projectedPlot, baseSetbacksM, podiumTargetAreaSqm);

  if (!podiumSearch.footprintMeters) {
    return { id: "podium-tower", label: "Podium + Tower", description: "", levels: [] };
  }

  const podiumFootprint: Feature<Polygon> = {
    type: "Feature",
    properties: {},
    geometry: unprojectPolygon(podiumSearch.footprintMeters, origin),
  };
  const podiumAreaSqm = podiumSearch.areaSqm;

  const podiumFloors = Math.min(PODIUM_FLOORS_BY_TYPE[buildingType], envelope.maxFloors);
  const podiumHeightM = Math.min(podiumFloors * floorToFloor, envelope.maxHeightM);
  const podiumGFASqm = podiumAreaSqm * podiumFloors;

  const levels: MassingLevel[] = [
    { footprint: podiumFootprint, baseElevationM: 0, topElevationM: podiumHeightM, floorCount: podiumFloors },
  ];

  const remainingGFASqm = Math.max(0, envelope.maxGFASqm - podiumGFASqm);
  const remainingHeightBudgetM = envelope.maxHeightM - podiumHeightM;
  const remainingFloorBudget = Math.max(
    0,
    Math.min(envelope.maxFloors - podiumFloors, Math.floor(remainingHeightBudgetM / floorToFloor)),
  );

  if (remainingFloorBudget > 0 && remainingGFASqm > 0) {
    const towerTargetAreaSqm = Math.min(
      remainingGFASqm / remainingFloorBudget,
      podiumAreaSqm * TOWER_MAX_FOOTPRINT_FRACTION_OF_PODIUM,
    );
    const towerSearch = findErosionForTargetArea(
      projectedPlot,
      baseSetbacksM,
      towerTargetAreaSqm,
      Math.max(40, podiumSearch.extraM + 40),
    );

    if (towerSearch.footprintMeters && towerSearch.areaSqm > 0 && towerSearch.areaSqm < podiumAreaSqm) {
      const towerFootprint: Feature<Polygon> = {
        type: "Feature",
        properties: {},
        geometry: unprojectPolygon(towerSearch.footprintMeters, origin),
      };
      const towerFloors = Math.min(
        remainingFloorBudget,
        Math.max(1, Math.round(remainingGFASqm / towerSearch.areaSqm)),
      );
      levels.push({
        footprint: towerFootprint,
        baseElevationM: podiumHeightM,
        topElevationM: Math.min(podiumHeightM + towerFloors * floorToFloor, envelope.maxHeightM),
        floorCount: towerFloors,
      });
    }
  }

  return {
    id: "podium-tower",
    label: "Podium + Tower",
    description: "Shrinks the ground footprint to clear the open-space minimum, then stacks a tower above.",
    levels,
  };
}
