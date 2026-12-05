import { MapView } from "./map/MapView";
import { BuildingTypeSelector } from "./ui/BuildingTypeSelector";
import { ChecklistPanel } from "./ui/ChecklistPanel";
import { MassingSwitcher } from "./ui/MassingSwitcher";
import { NotSupportedBanner } from "./ui/NotSupportedBanner";
import { ZoneLegend } from "./ui/ZoneLegend";
import { ZonePanel } from "./ui/ZonePanel";

function App() {
  return (
    <div style={{ position: "fixed", inset: 0 }}>
      <MapView />
      <aside className="side-panel">
        <h1 className="app-title">Bangkok Plot-to-Building</h1>
        <p className="app-subtitle">
          Draw a plot in the Ekkamai–Bang Kapi corridor to see its buildable envelope and concept
          massings.
        </p>
        <ZoneLegend />
        <ZonePanel />
        <BuildingTypeSelector />
        <MassingSwitcher />
        <ChecklistPanel />
      </aside>
      <NotSupportedBanner />
    </div>
  );
}

export default App;
