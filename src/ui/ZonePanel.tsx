import { useAppStore } from "../state/appStore";
import { ZONE_IDS, ZONE_RULES } from "../zoning/zoneConfig";
import type { ZoneId } from "../zoning/types";

export function ZonePanel() {
  const selectedZone = useAppStore((s) => s.selectedZone);
  const setSelectedZone = useAppStore((s) => s.setSelectedZone);
  const locationStatus = useAppStore((s) => s.locationStatus);

  const zone = ZONE_RULES[selectedZone];
  const verifiedMatch =
    locationStatus?.status === "in-corridor" ? locationStatus.verifiedZoneMatch : undefined;
  const mismatch = verifiedMatch && verifiedMatch !== selectedZone;
  const noVerifiedMatch = locationStatus?.status === "in-corridor" && verifiedMatch === null;

  return (
    <section className="panel-section">
      <label className="field-label" htmlFor="zone-select">
        Zone
      </label>
      <select
        id="zone-select"
        value={selectedZone}
        onChange={(e) => setSelectedZone(e.target.value as ZoneId)}
      >
        {ZONE_IDS.map((id) => (
          <option key={id} value={id}>
            {ZONE_RULES[id].label}
          </option>
        ))}
      </select>

      <dl className="rule-grid">
        <dt>FAR</dt>
        <dd>{zone.far.toFixed(1)}</dd>
        <dt>Open Space Ratio</dt>
        <dd>{zone.osrPercent}%</dd>
        <dt>Height cap</dt>
        <dd>{zone.maxHeightToRoadWidthRatio}× frontage road width</dd>
      </dl>

      {mismatch && (
        <p className="warning">
          This spot's verified zoning is {verifiedMatch}, not {selectedZone}. Proceeding with your
          selection, but results won't match the real parcel.
        </p>
      )}
      {noVerifiedMatch && (
        <p className="warning">
          No research-verified zone boundary at this exact spot — using generic {selectedZone} rules.
        </p>
      )}
    </section>
  );
}
