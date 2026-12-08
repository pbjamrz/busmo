// import { demoBuses, getBusEta, type BusId } from "@/lib/bus-data";
// import { routeStops, type RouteStop } from "@/lib/route-data";

// export default function BusNextStop({ busId, stops }: { busId: BusId; stops: RouteStop[] }) {
//   const { nextStopId } = demoBuses[busId];
//   const nextStop = stops.find(({ demoStopId }) => demoStopId === nextStopId)
//     ?? routeStops.find(({ id }) => id === nextStopId);
//   const eta = getBusEta(busId, nextStopId);

//   return <>{nextStop?.name}{eta !== undefined && ` • ${eta} min`}</>;
// }


import type { Bus } from "@/lib/bus-data";
import type { RouteStop } from "@/lib/route-data";

// route_stop gives the order of stops, so the stop after the bus's next stop is the one that follows it.
export function getNextStops(bus: Bus, stops: RouteStop[]) {
  const index = stops.findIndex(({ id }) => id === bus.nextStopId);
  if (index === -1) return { next: undefined, following: undefined };
  return { next: stops[index], following: stops[index + 1] };
}

export default function BusNextStop({ bus, stops }: { bus: Bus; stops: RouteStop[] }) {
  const { next } = getNextStops(bus, stops);
  return <>{next?.name ?? "Unknown"}</>;
}
