import { ZONE_IDS, ZONE_RULES } from "../zoning/zoneConfig";
import { ZONE_COLORS } from "../zoning/zoneColors";

export function ZoneLegend() {
  return (
    <section className="panel-section">
      <div className="field-label">Supported zones</div>
      <ul className="legend-list">
        {ZONE_IDS.map((id) => (
          <li key={id} className="legend-row">
            <span className="legend-swatch" style={{ background: ZONE_COLORS[id] }} />
            <span>{ZONE_RULES[id].label}</span>
          </li>
        ))}
      </ul>
      <p className="description">
        Highlighted areas are research-verified zone vicinities within the Ekkamai–Bang Kapi corridor
        (dashed outline). Drawing elsewhere in the corridor still works, using your manually selected
        zone's rules.
      </p>
    </section>
  );
}
