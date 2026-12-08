import { demoBuses, getBusEta, type BusId } from "@/lib/bus-data";
import { routeStops, type RouteStop } from "@/lib/route-data";

export default function BusNextStop({ busId, stops }: { busId: BusId; stops: RouteStop[] }) {
  const { nextStopId } = demoBuses[busId];
  const nextStop = stops.find(({ demoStopId }) => demoStopId === nextStopId)
    ?? routeStops.find(({ id }) => id === nextStopId);
  const eta = getBusEta(busId, nextStopId);

  return <>{nextStop?.name}{eta !== undefined && ` • ${eta} min`}</>;
}
