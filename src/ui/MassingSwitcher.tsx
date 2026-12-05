import { useAppStore } from "../state/appStore";

export function MassingSwitcher() {
  const massings = useAppStore((s) => s.massings);
  const validations = useAppStore((s) => s.validations);
  const activeMassingIndex = useAppStore((s) => s.activeMassingIndex);
  const setActiveMassingIndex = useAppStore((s) => s.setActiveMassingIndex);

  if (massings.length === 0) return null;

  return (
    <section className="panel-section">
      <div className="field-label">Concept massing</div>
      <div className="tab-row">
        {massings.map((design, idx) => (
          <button
            key={design.id}
            type="button"
            className={idx === activeMassingIndex ? "tab active" : "tab"}
            onClick={() => setActiveMassingIndex(idx)}
          >
            {design.label}
            <span className={validations[idx]?.overallPass ? "tab-badge pass" : "tab-badge fail"}>
              {validations[idx]?.overallPass ? "Pass" : "Fail"}
            </span>
          </button>
        ))}
      </div>
      <p className="description">{massings[activeMassingIndex]?.description}</p>
    </section>
  );
}
