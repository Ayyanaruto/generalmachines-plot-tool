import { useAppStore } from "../state/appStore";
import { BUILDING_TYPE_LABELS, type BuildingType } from "../zoning/types";

const BUILDING_TYPES = Object.keys(BUILDING_TYPE_LABELS) as BuildingType[];

export function BuildingTypeSelector() {
  const buildingType = useAppStore((s) => s.buildingType);
  const setBuildingType = useAppStore((s) => s.setBuildingType);

  return (
    <section className="panel-section">
      <label className="field-label" htmlFor="building-type-select">
        Building type
      </label>
      <select
        id="building-type-select"
        value={buildingType}
        onChange={(e) => setBuildingType(e.target.value as BuildingType)}
      >
        {BUILDING_TYPES.map((type) => (
          <option key={type} value={type}>
            {BUILDING_TYPE_LABELS[type]}
          </option>
        ))}
      </select>
    </section>
  );
}
