import { booleanIntersects } from "@turf/turf";
import type { Feature, Polygon } from "geojson";
import { CORRIDOR_BBOX_POLYGON } from "../data/corridor-bbox";
import { ZONE_BOUNDARIES } from "../data/zoneBoundaries";
import type { LocationStatus, ZoneId } from "./types";

/**
 * Determines whether a drawn plot falls inside the supported corridor and,
 * if so, whether it overlaps one of the research-verified zone vicinities.
 * This never auto-selects a zone for the user — it only reports a match (or
 * mismatch) against their manual selection, surfaced as a warning in the UI.
 */
export function classifyLocation(plot: Feature<Polygon>): LocationStatus {
  if (!booleanIntersects(plot, CORRIDOR_BBOX_POLYGON)) {
    return { status: "outside-corridor" };
  }

  const match = ZONE_BOUNDARIES.features.find((f) => booleanIntersects(plot, f));
  return {
    status: "in-corridor",
    verifiedZoneMatch: (match?.properties?.zone as ZoneId | undefined) ?? null,
  };
}
