import GeometryFactory from "jsts/org/locationtech/jts/geom/GeometryFactory.js";
import GeoJSONReader from "jsts/org/locationtech/jts/io/GeoJSONReader.js";
import GeoJSONWriter from "jsts/org/locationtech/jts/io/GeoJSONWriter.js";
import type { Feature, Polygon, Position } from "geojson";

/**
 * JSTS (and our half-plane erosion algorithm) need a planar, meters-based
 * coordinate system — raw lon/lat degrees aren't uniform distance units, so a
 * "3 meter setback" can't be expressed directly in degrees. We project to a
 * local equirectangular approximation centered on the plot (accurate enough
 * at plot scale, tens-to-low-hundreds of meters) and unproject back after.
 */
export interface LocalOrigin {
  lon: number;
  lat: number;
}

const EARTH_RADIUS_M = 6371000;
const DEG_TO_RAD = Math.PI / 180;

export function toLocalMeters([lon, lat]: Position, origin: LocalOrigin): [number, number] {
  const x = (lon - origin.lon) * DEG_TO_RAD * EARTH_RADIUS_M * Math.cos(origin.lat * DEG_TO_RAD);
  const y = (lat - origin.lat) * DEG_TO_RAD * EARTH_RADIUS_M;
  return [x, y];
}

export function toLonLat([x, y]: Position, origin: LocalOrigin): [number, number] {
  const lon = origin.lon + x / (DEG_TO_RAD * EARTH_RADIUS_M * Math.cos(origin.lat * DEG_TO_RAD));
  const lat = origin.lat + y / (DEG_TO_RAD * EARTH_RADIUS_M);
  return [lon, lat];
}

function mapRings(rings: Position[][], fn: (p: Position) => Position): Position[][] {
  return rings.map((ring) => ring.map(fn));
}

export function projectPolygon(polygon: Feature<Polygon> | Polygon, origin: LocalOrigin): Polygon {
  const geom = "geometry" in polygon ? polygon.geometry : polygon;
  return { type: "Polygon", coordinates: mapRings(geom.coordinates, (p) => toLocalMeters(p, origin)) };
}

export function unprojectPolygon(polygon: Polygon, origin: LocalOrigin): Polygon {
  return { type: "Polygon", coordinates: mapRings(polygon.coordinates, (p) => toLonLat(p, origin)) };
}

const reader = new GeoJSONReader(new GeometryFactory());
const writer = new GeoJSONWriter();

/** polygon coordinates must already be in local meters. */
export function toJstsGeometry(polygon: Polygon) {
  return reader.read(polygon);
}

/** returns a Polygon in local meters — caller must unproject. */
export function fromJstsGeometry(geometry: unknown): Polygon | null {
  const written = writer.write(geometry) as Polygon | { type: string };
  if (!written || (written.type !== "Polygon" && written.type !== "MultiPolygon")) return null;
  if (written.type === "MultiPolygon") {
    // Keep the largest ring if an operation fragments the result slightly —
    // happens occasionally with near-degenerate inputs; picking the largest
    // piece is the practical choice for a "buildable footprint" concept.
    const polys = (written as unknown as { coordinates: Position[][][] }).coordinates;
    const areaOf = (rings: Position[][]) => {
      const ring = rings[0];
      let a = 0;
      for (let i = 0; i < ring.length - 1; i++) {
        a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
      }
      return Math.abs(a) / 2;
    };
    const largest = polys.reduce((best, cur) => (areaOf(cur) > areaOf(best) ? cur : best));
    return { type: "Polygon", coordinates: largest };
  }
  return written as Polygon;
}
