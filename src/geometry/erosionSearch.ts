import type { Polygon } from "geojson";
import { erodeByPerEdgeSetback } from "./setback";

export interface ErosionSearchResult {
  extraM: number;
  footprintMeters: Polygon | null;
  areaSqm: number;
}

function ringAreaSqm(polygon: Polygon): number {
  const ring = polygon.coordinates[0];
  let a = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return Math.abs(a) / 2;
}

/**
 * Finds the smallest additional uniform setback ("extra", applied on top of
 * baseSetbacksM for every edge) such that the eroded footprint's area is at
 * or below targetAreaSqm. Erosion area is monotonically non-increasing in
 * extra, so binary search applies. If the target is unreachable before the
 * footprint fully erodes away, returns the smallest achievable footprint
 * instead (never fabricates area it didn't actually compute).
 */
export function findErosionForTargetArea(
  projectedPlot: Polygon,
  baseSetbacksM: number[],
  targetAreaSqm: number,
  maxExtraM = 40,
): ErosionSearchResult {
  const atExtra = (extraM: number) => erodeByPerEdgeSetback(projectedPlot, baseSetbacksM.map((s) => s + extraM));

  const atZero = atExtra(0);
  const zeroArea = atZero ? ringAreaSqm(atZero) : 0;
  if (zeroArea <= targetAreaSqm) {
    return { extraM: 0, footprintMeters: atZero, areaSqm: zeroArea };
  }

  let lo = 0;
  let hi = maxExtraM;
  let best: ErosionSearchResult = { extraM: 0, footprintMeters: atZero, areaSqm: zeroArea };

  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    const footprint = atExtra(mid);
    const areaSqm = footprint ? ringAreaSqm(footprint) : 0;

    if (footprint && areaSqm > targetAreaSqm) {
      lo = mid;
    } else {
      hi = mid;
      best = { extraM: mid, footprintMeters: footprint, areaSqm };
    }
  }

  return best;
}
