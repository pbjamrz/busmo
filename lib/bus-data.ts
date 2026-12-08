// import { demoRoute, type Coordinates, type StopId } from "./route-data";
// import type { CapacityStatus } from "./capacity-reports";

// type BusFixture = {
//   routeId: typeof demoRoute.id;
//   direction: "outbound" | "inbound";
//   coordinates: Coordinates;
//   plateNumber: string;
//   farePhp: number;
//   nextStopId: StopId;
//   initialCapacityStatus: CapacityStatus;
//   // Keys are the stops the bus will serve on its current trip.
//   etaMinutesByStop: Partial<Record<StopId, number>>;
// };

// // Outbound follows the route's stop order. Inbound follows the reverse order.
// export const demoBuses = {
//   B01: {
//     routeId: demoRoute.id,
//     direction: "outbound",
//     coordinates: [14.516, 121.2445],
//     plateNumber: "DEMO-001",
//     farePhp: 30,
//     nextStopId: "savemore-market",
//     initialCapacityStatus: "Available seats",
//     etaMinutesByStop: {
//       "savemore-market": 2,
//       "petron-station": 3,
//       "jollibee-baras": 6,
//     },
//   },
//   B02: {
//     routeId: demoRoute.id,
//     direction: "inbound",
//     coordinates: [14.524, 121.256],
//     plateNumber: "DEMO-002",
//     farePhp: 35,
//     nextStopId: "petron-station",
//     initialCapacityStatus: "Standing only",
//     etaMinutesByStop: {
//       "petron-station": 8,
//       "imatong-court": 15,
//     },
//   },
//   B03: {
//     routeId: demoRoute.id,
//     direction: "outbound",
//     coordinates: [14.52, 121.25],
//     plateNumber: "DEMO-003",
//     farePhp: 28,
//     nextStopId: "petron-station",
//     initialCapacityStatus: "Available seats",
//     etaMinutesByStop: {
//       "petron-station": 5,
//       "jollibee-baras": 9,
//       "tomas-claudio-colleges": 14,
//     },
//   },
// } satisfies Record<string, BusFixture>;

// export type BusId = keyof typeof demoBuses;

// export const demoBusIds = Object.keys(demoBuses) as BusId[];

// export function isBusId(busId: string): busId is BusId {
//   return Object.hasOwn(demoBuses, busId);
// }

// export function getBusEta(busId: BusId, stopId: StopId) {
//   const bus: BusFixture = demoBuses[busId];
//   return bus.etaMinutesByStop[stopId];
// }

import { parseGeographyPoint, type Coordinates } from "./geo";
import { getSupabaseClient, requireSupabaseClient } from "./supabase";

// Row shape of the `bus` table. `next_stop` references bus_stop.id and `route` references route.id.
export type Bus = {
  plate: string;
  nextStopId: number | null;
  routeId: number | null;
  seatingStatus: string;
  coordinates: Coordinates | null;
  updatedAt: string | null;
};

export async function getBuses(signal: AbortSignal): Promise<Bus[]> {
  const { data, error } = await requireSupabaseClient()
    .from("bus")
    .select("plate, next_stop, route, seating_status, current_location, updated_at")
    .order("plate")
    .abortSignal(signal);
  if (error) throw error;

  return (data ?? []).flatMap((row) =>
    typeof row.plate === "string"
      ? [{
          plate: row.plate,
          nextStopId: Number.isInteger(row.next_stop) ? row.next_stop : null,
          routeId: Number.isInteger(row.route) ? row.route : null,
          seatingStatus: String(row.seating_status ?? ""),
          coordinates: parseGeographyPoint(row.current_location),
          updatedAt: typeof row.updated_at === "string" ? row.updated_at : null,
        }]
      : [],
  );
}

let channelCount = 0;

// Calls onChange whenever the bus table changes. Needs Realtime enabled for `bus`;
// the polling in useTransitData covers the case where it is not.
export function subscribeToBusChanges(onChange: () => void) {
  const supabase = getSupabaseClient();
  if (!supabase) return () => {};

  const channel = supabase
    .channel(`busmo-bus-changes-${channelCount++}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "bus" }, onChange)
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
