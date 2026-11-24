import { demoBuses, getBusEta, type BusId } from "@/lib/bus-data";
import { routeStops } from "@/lib/route-data";

export default function BusNextStop({ busId }: { busId: BusId }) {
  const { nextStopId } = demoBuses[busId];
  const nextStop = routeStops.find(({ id }) => id === nextStopId);
  const eta = getBusEta(busId, nextStopId);

  return <>{nextStop?.name}{eta !== undefined && ` • ${eta} min`}</>;
}
