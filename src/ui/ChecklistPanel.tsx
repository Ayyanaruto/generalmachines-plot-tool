import { useAppStore } from "../state/appStore";

function CheckRow({ label, pass, detail }: { label: string; pass: boolean; detail: string }) {
  return (
    <li className={pass ? "check-row pass" : "check-row fail"}>
      <span className="check-icon">{pass ? "✓" : "✗"}</span>
      <span className="check-label">{label}</span>
      <span className="check-detail">{detail}</span>
    </li>
  );
}

export function ChecklistPanel() {
  const massings = useAppStore((s) => s.massings);
  const validations = useAppStore((s) => s.validations);
  const activeMassingIndex = useAppStore((s) => s.activeMassingIndex);
  const envelope = useAppStore((s) => s.envelope);

  const validation = validations[activeMassingIndex];
  if (!validation || massings.length === 0 || !envelope) return null;

  return (
    <section className="panel-section">
      <div className="field-label">Checklist</div>
      <ul className="check-list">
        <CheckRow
          label="FAR"
          pass={validation.far.pass}
          detail={`${validation.far.detail.actualGFASqm.toFixed(0)} / ${validation.far.detail.requiredMax.toFixed(0)} m² GFA`}
        />
        <CheckRow
          label="Open space (OSR)"
          pass={validation.osr.pass}
          detail={`${validation.osr.detail.actualSqm.toFixed(0)} / ${validation.osr.detail.requiredSqm.toFixed(0)} m² min`}
        />
        <CheckRow
          label="Setbacks"
          pass={validation.setback.pass}
          detail={
            validation.setback.pass
              ? "within envelope"
              : `${validation.setback.detail.violatingLevelIndexes.length} level(s) exceed envelope`
          }
        />
        <CheckRow
          label="Height"
          pass={validation.height.pass}
          detail={`${validation.height.detail.actualM.toFixed(1)} / ${validation.height.detail.maxAllowedM.toFixed(1)} m`}
        />
      </ul>
    </section>
  );
}
