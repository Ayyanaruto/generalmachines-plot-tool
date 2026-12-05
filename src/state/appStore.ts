import type { Feature, Polygon } from "geojson";
import { create } from "zustand";
import { CORRIDOR_ROADS } from "../data/corridorRoads";
import { computeEnvelope } from "../geometry/envelope";
import type { EnvelopeResult } from "../geometry/types";
import { generateMassings } from "../massing/generateMassings";
import type { MassingDesign, ValidationResult } from "../massing/types";
import { validateMassing } from "../massing/validate";
import { classifyLocation } from "../zoning/lookupZone";
import { ZONE_RULES } from "../zoning/zoneConfig";
import type { BuildingType, LocationStatus, ZoneId } from "../zoning/types";

interface AppState {
  plotPolygon: Feature<Polygon> | null;
  selectedZone: ZoneId;
  buildingType: BuildingType;
  locationStatus: LocationStatus | null;
  envelope: EnvelopeResult | null;
  massings: MassingDesign[];
  validations: ValidationResult[];
  activeMassingIndex: number;
  setPlotPolygon: (plot: Feature<Polygon> | null) => void;
  setSelectedZone: (zone: ZoneId) => void;
  setBuildingType: (type: BuildingType) => void;
  setActiveMassingIndex: (index: number) => void;
}

const RECOMPUTE_DEBOUNCE_MS = 150;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleRecompute(set: (partial: Partial<AppState>) => void, get: () => AppState) {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    const { plotPolygon, selectedZone, buildingType } = get();

    if (!plotPolygon) {
      set({ locationStatus: null, envelope: null, massings: [], validations: [], activeMassingIndex: 0 });
      return;
    }

    const locationStatus = classifyLocation(plotPolygon);
    if (locationStatus.status === "outside-corridor") {
      set({ locationStatus, envelope: null, massings: [], validations: [], activeMassingIndex: 0 });
      return;
    }

    const zone = ZONE_RULES[selectedZone];
    const envelope = computeEnvelope(plotPolygon, zone, buildingType, CORRIDOR_ROADS);
    const massings = generateMassings(plotPolygon, zone, buildingType, envelope, CORRIDOR_ROADS);
    const validations = massings.map((m) => validateMassing(m, envelope));

    set({ locationStatus, envelope, massings, validations, activeMassingIndex: 0 });
  }, RECOMPUTE_DEBOUNCE_MS);
}

export const useAppStore = create<AppState>((set, get) => ({
  plotPolygon: null,
  selectedZone: "Y.6",
  buildingType: "mid-rise-residential",
  locationStatus: null,
  envelope: null,
  massings: [],
  validations: [],
  activeMassingIndex: 0,

  setPlotPolygon: (plot) => {
    set({ plotPolygon: plot });
    scheduleRecompute(set, get);
  },
  setSelectedZone: (zone) => {
    set({ selectedZone: zone });
    scheduleRecompute(set, get);
  },
  setBuildingType: (type) => {
    set({ buildingType: type });
    scheduleRecompute(set, get);
  },
  setActiveMassingIndex: (index) => set({ activeMassingIndex: index }),
}));
