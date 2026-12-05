import { useAppStore } from "../state/appStore";

export function NotSupportedBanner() {
  const plotPolygon = useAppStore((s) => s.plotPolygon);
  const locationStatus = useAppStore((s) => s.locationStatus);

  if (!plotPolygon || !locationStatus || locationStatus.status !== "outside-corridor") return null;

  return (
    <div className="not-supported-banner">
      This plot is outside the Ekkamai–Bang Kapi corridor — zoning data isn't available here. Draw a
      plot inside the supported area.
    </div>
  );
}
