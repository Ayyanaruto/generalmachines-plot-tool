import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import type { Feature, FeatureCollection, Polygon } from "geojson";
import { CORRIDOR_BBOX_POLYGON } from "../data/corridor-bbox";
import { CORRIDOR_BUILDINGS } from "../data/corridorBuildings";
import { ZONE_BOUNDARIES } from "../data/zoneBoundaries";
import type { EnvelopeResult } from "../geometry/types";
import type { MassingDesign, ValidationResult } from "../massing/types";
import { ZONE_COLORS } from "../zoning/zoneColors";

const SOURCE_SUPPORTED_ZONES = "supported-zones";
const SOURCE_CORRIDOR_BOUNDARY = "corridor-boundary";
const SOURCE_REAL_BUILDINGS = "real-buildings";
const SOURCE_ENVELOPE = "envelope";
const SOURCE_MASSING = "massing";

const ZONE_FILL_COLOR_EXPRESSION = [
  "match",
  ["get", "zone"],
  "Y.5",
  ZONE_COLORS["Y.5"],
  "Y.6",
  ZONE_COLORS["Y.6"],
  "Y.7",
  ZONE_COLORS["Y.7"],
  "#999999",
] as const;

const EMPTY_COLLECTION: FeatureCollection = { type: "FeatureCollection", features: [] };

interface LevelLike {
  footprint: Feature<Polygon>;
  baseElevationM: number;
  topElevationM: number;
}

function levelsToCollection<T extends LevelLike>(levels: T[], extraProps: (level: T) => Record<string, unknown> = () => ({})): FeatureCollection {
  return {
    type: "FeatureCollection",
    features: levels.map((level) => ({
      type: "Feature",
      properties: { base: level.baseElevationM, height: level.topElevationM, ...extraProps(level) },
      geometry: level.footprint.geometry,
    })),
  };
}

/** Adds all static/dynamic sources and layers once, on map load. Safe to call only once per map instance. */
export function ensureLayers(map: MapLibreMap) {
  // Ground-level context layers first, so 3D building/envelope/massing
  // extrusions added after them render on top rather than being occluded.
  map.addSource(SOURCE_CORRIDOR_BOUNDARY, { type: "geojson", data: CORRIDOR_BBOX_POLYGON });
  map.addLayer({
    id: "corridor-boundary-line",
    type: "line",
    source: SOURCE_CORRIDOR_BOUNDARY,
    paint: { "line-color": "#e2e8f0", "line-width": 1.5, "line-dasharray": [2, 2], "line-opacity": 0.5 },
  });

  map.addSource(SOURCE_SUPPORTED_ZONES, { type: "geojson", data: ZONE_BOUNDARIES });
  map.addLayer({
    id: "supported-zones-fill",
    type: "fill",
    source: SOURCE_SUPPORTED_ZONES,
    paint: { "fill-color": ZONE_FILL_COLOR_EXPRESSION as unknown as string, "fill-opacity": 0.22 },
  });
  map.addLayer({
    id: "supported-zones-outline",
    type: "line",
    source: SOURCE_SUPPORTED_ZONES,
    paint: {
      "line-color": ZONE_FILL_COLOR_EXPRESSION as unknown as string,
      "line-width": 2,
      "line-opacity": 0.8,
    },
  });

  map.addSource(SOURCE_REAL_BUILDINGS, { type: "geojson", data: CORRIDOR_BUILDINGS as unknown as FeatureCollection });
  map.addLayer({
    id: "real-buildings-fill",
    type: "fill-extrusion",
    source: SOURCE_REAL_BUILDINGS,
    paint: {
      "fill-extrusion-base": 0,
      "fill-extrusion-height": ["get", "heightM"],
      "fill-extrusion-color": [
        "match",
        ["get", "heightSource"],
        "tag",
        "#9aa5b1",
        "levels",
        "#aeb6c0",
        "#c3c9d1",
      ],
      "fill-extrusion-opacity": 0.85,
    },
  });

  map.addSource(SOURCE_ENVELOPE, { type: "geojson", data: EMPTY_COLLECTION });
  map.addLayer({
    id: "envelope-fill",
    type: "fill-extrusion",
    source: SOURCE_ENVELOPE,
    paint: {
      "fill-extrusion-base": ["get", "base"],
      "fill-extrusion-height": ["get", "height"],
      "fill-extrusion-color": "#2563eb",
      "fill-extrusion-opacity": 0.18,
    },
  });

  map.addSource(SOURCE_MASSING, { type: "geojson", data: EMPTY_COLLECTION });
  map.addLayer({
    id: "massing-fill",
    type: "fill-extrusion",
    source: SOURCE_MASSING,
    paint: {
      "fill-extrusion-base": ["get", "base"],
      "fill-extrusion-height": ["get", "height"],
      "fill-extrusion-color": ["case", ["get", "levelPass"], "#16a34a", "#dc2626"],
      "fill-extrusion-opacity": 0.75,
    },
  });
}

export function updateEnvelopeLayer(map: MapLibreMap, envelope: EnvelopeResult | null) {
  const source = map.getSource(SOURCE_ENVELOPE) as GeoJSONSource | undefined;
  if (!source) return;
  source.setData(envelope ? levelsToCollection(envelope.levels) : EMPTY_COLLECTION);
}

export function updateMassingLayer(
  map: MapLibreMap,
  design: MassingDesign | null,
  validation: ValidationResult | null,
) {
  const source = map.getSource(SOURCE_MASSING) as GeoJSONSource | undefined;
  if (!source) return;
  if (!design) {
    source.setData(EMPTY_COLLECTION);
    return;
  }
  const violatingIndexes = new Set(validation?.setback.detail.violatingLevelIndexes ?? []);
  source.setData(
    levelsToCollection(design.levels, (level) => ({
      levelPass: !violatingIndexes.has(design.levels.indexOf(level)),
    })),
  );
}
