import { area, booleanContains } from "@turf/turf";
import type { EnvelopeResult } from "../geometry/types";
import type { MassingDesign, ValidationResult } from "./types";

const EPSILON_SQM = 0.5;
const EPSILON_M = 0.05;

export function validateMassing(design: MassingDesign, envelope: EnvelopeResult): ValidationResult {
  const actualGFASqm = design.levels.reduce((sum, l) => sum + area(l.footprint) * l.floorCount, 0);
  const actualFAR = envelope.plotAreaSqm > 0 ? actualGFASqm / envelope.plotAreaSqm : 0;
  const farPass = actualGFASqm <= envelope.maxGFASqm + EPSILON_SQM;

  const groundCoverageAreaSqm = design.levels.length > 0 ? area(design.levels[0].footprint) : 0;
  const actualOpenSqm = envelope.plotAreaSqm - groundCoverageAreaSqm;
  const osrPass = actualOpenSqm >= envelope.minOpenSpaceSqm - EPSILON_SQM;

  const violatingLevelIndexes: number[] = [];
  design.levels.forEach((level, idx) => {
    const overlappingBands = envelope.levels.filter(
      (band) => band.baseElevationM < level.topElevationM && band.topElevationM > level.baseElevationM,
    );
    const containedInAll = overlappingBands.every((band) => booleanContains(band.footprint, level.footprint));
    if (!containedInAll) violatingLevelIndexes.push(idx);
  });

  const actualM = design.levels.reduce((max, l) => Math.max(max, l.topElevationM), 0);
  const heightPass = actualM <= envelope.maxHeightM + EPSILON_M;

  const far = { pass: farPass, detail: { requiredMax: envelope.maxGFASqm, actualGFASqm, actualFAR } };
  const osr = { pass: osrPass, detail: { requiredSqm: envelope.minOpenSpaceSqm, actualSqm: actualOpenSqm } };
  const setback = { pass: violatingLevelIndexes.length === 0, detail: { violatingLevelIndexes } };
  const height = { pass: heightPass, detail: { maxAllowedM: envelope.maxHeightM, actualM } };

  return {
    far,
    osr,
    setback,
    height,
    overallPass: far.pass && osr.pass && setback.pass && height.pass,
  };
}
