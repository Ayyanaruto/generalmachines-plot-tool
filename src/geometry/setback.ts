import OverlayOp from "jsts/org/locationtech/jts/operation/overlay/OverlayOp.js";
import type { Polygon, Position } from "geojson";
import { fromJstsGeometry, toJstsGeometry } from "./jstsAdapter";

function signedArea(ring: Position[]): number {
  let a = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return a / 2;
}

function sub(a: Position, b: Position): [number, number] {
  return [a[0] - b[0], a[1] - b[1]];
}
function normalize([x, y]: [number, number]): [number, number] {
  const len = Math.hypot(x, y) || 1;
  return [x / len, y / len];
}

/**
 * Erodes a polygon (local meter coordinates) by an independent setback
 * distance per exterior-ring edge. Turf's buffer only supports one uniform
 * distance for the whole polygon and breaks down on concave/reflex shapes;
 * this builds one big inward half-plane per edge and intersects them all via
 * JSTS's robust overlay op, which handles arbitrary concave input correctly.
 *
 * @param setbacksM one distance per edge, aligned with ring[i] -> ring[i+1].
 * @returns eroded polygon in local meters, or null if fully eroded away.
 */
export function erodeByPerEdgeSetback(polygonMeters: Polygon, setbacksM: number[]): Polygon | null {
  const ring = polygonMeters.coordinates[0];
  const edgeCount = ring.length - 1;
  if (setbacksM.length !== edgeCount) {
    throw new Error(`setbacksM length (${setbacksM.length}) must match edge count (${edgeCount})`);
  }

  const ccw = signedArea(ring) > 0;

  const xs = ring.map((p) => p[0]);
  const ys = ring.map((p) => p[1]);
  const diag = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const BIG = Math.max(diag * 20, 1000);

  let current = toJstsGeometry(polygonMeters);

  for (let i = 0; i < edgeCount; i++) {
    const d = setbacksM[i];
    if (d <= 0) continue;

    const p1 = ring[i];
    const p2 = ring[i + 1];
    const [dx, dy] = sub(p2, p1);
    const tangent = normalize([dx, dy]);
    const rawNormal: [number, number] = [-tangent[1], tangent[0]]; // left-of-travel normal
    const inwardNormal: [number, number] = ccw ? rawNormal : [-rawNormal[0], -rawNormal[1]];

    const offsetP1: Position = [p1[0] + inwardNormal[0] * d, p1[1] + inwardNormal[1] * d];
    const offsetP2: Position = [p2[0] + inwardNormal[0] * d, p2[1] + inwardNormal[1] * d];

    const far1: Position = [offsetP1[0] - tangent[0] * BIG, offsetP1[1] - tangent[1] * BIG];
    const far2: Position = [offsetP2[0] + tangent[0] * BIG, offsetP2[1] + tangent[1] * BIG];
    const far2Deep: Position = [far2[0] + inwardNormal[0] * BIG, far2[1] + inwardNormal[1] * BIG];
    const far1Deep: Position = [far1[0] + inwardNormal[0] * BIG, far1[1] + inwardNormal[1] * BIG];

    const halfPlane: Polygon = {
      type: "Polygon",
      coordinates: [[far1, far2, far2Deep, far1Deep, far1]],
    };

    const halfPlaneGeom = toJstsGeometry(halfPlane);
    current = OverlayOp.intersection(current, halfPlaneGeom);
    if (current.isEmpty()) return null;
  }

  if (current.getArea() < 0.01) return null;
  return fromJstsGeometry(current);
}
