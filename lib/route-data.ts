// export type Coordinates = [latitude: number, longitude: number];

// type Stop = {
//   name: string;
//   description: string;
//   coordinates: Coordinates;
// };

// const stopsById = {
//   "imatong-court": {
//     name: "Imatong Court",
//     description: "Sample stop",
//     coordinates: [14.514, 121.242],
//   },
//   "savemore-market": {
//     name: "Savemore Market",
//     description: "Sample stop",
//     coordinates: [14.518, 121.247],
//   },
//   "petron-station": {
//     name: "Petron Station",
//     description: "Sample stop",
//     coordinates: [14.522, 121.253],
//   },
//   "jollibee-baras": {
//     name: "Jollibee Baras",
//     description: "Sample stop",
//     coordinates: [14.526, 121.259],
//   },
//   sagbat: {
//     name: "Sagbat",
//     description: "Sample stop",
//     coordinates: [14.531, 121.249],
//   },
//   "tomas-claudio-colleges": {
//     name: "Tomas Claudio Colleges",
//     description: "Sample stop",
//     coordinates: [14.524, 121.243],
//   },
// } satisfies Record<string, Stop>;

// export type StopId = keyof typeof stopsById;

// export type RouteStop = {
//   id: string;
//   name: string;
//   coordinates: Coordinates;
//   demoStopId?: StopId;
// };

// type Route = {
//   id: string;
//   name: string;
//   color: string;
//   stopIds: StopId[];
//   geometry: Coordinates[];
// };

// // The stop locations and route line use illustrative coordinates.
// export const demoRoute = {
//   id: "rizal-bus-route" as const,
//   name: "Rizal Bus Route",
//   color: "rgb(37 99 235 / 0.84)",
//   stopIds: [
//     "imatong-court",
//     "savemore-market",
//     "petron-station",
//     "jollibee-baras",
//     "sagbat",
//     "tomas-claudio-colleges",
//   ],
//   geometry: [
//     [14.514, 121.242],
//     [14.518, 121.247],
//     [14.522, 121.253],
//     [14.526, 121.259],
//     [14.531, 121.249],
//     [14.524, 121.243],
//   ],
// } satisfies Route;

// export const routeStops = demoRoute.stopIds.map((id) => ({
//   id,
//   demoStopId: id,
//   ...stopsById[id],
// }));

import { requireSupabaseClient } from "./supabase";
import type { Stop } from "./stop-data";

export const routeColor = "rgb(37 99 235 / 0.84)";

// Row shape of the `route` table: id (int4), name (text).
export type Route = {
  id: number;
  name: string;
};

// Row shape of the `route_stop` table: route_id, stop_id and seq_position (all int4).
export type RouteStopLink = {
  routeId: number;
  stopId: number;
  seqPosition: number;
};

// A stop as it appears on one route, in travel order.
export type RouteStop = Stop & { seqPosition: number };

export async function getRoutes(signal: AbortSignal): Promise<Route[]> {
  const { data, error } = await requireSupabaseClient()
    .from("route")
    .select("id, name")
    .order("id")
    .abortSignal(signal);
  if (error) throw error;

  return (data ?? []).flatMap((row) =>
    Number.isInteger(row.id) && typeof row.name === "string"
      ? [{ id: row.id, name: row.name.trim() }]
      : [],
  );
}

export async function getRouteStopLinks(signal: AbortSignal): Promise<RouteStopLink[]> {
  const { data, error } = await requireSupabaseClient()
    .from("route_stop")
    .select("route_id, stop_id, seq_position")
    .order("route_id")
    .order("seq_position")
    .abortSignal(signal);
  if (error) throw error;

  return (data ?? []).flatMap((row) =>
    Number.isInteger(row.route_id) && Number.isInteger(row.stop_id) && Number.isInteger(row.seq_position)
      ? [{ routeId: row.route_id, stopId: row.stop_id, seqPosition: row.seq_position }]
      : [],
  );
}

// Joins route_stop with bus_stop to get a route's stops in order.
export function buildRouteStops(routeId: number, stops: Stop[], links: RouteStopLink[]): RouteStop[] {
  const stopsById = new Map(stops.map((stop) => [stop.id, stop]));

  return links
    .filter((link) => link.routeId === routeId)
    .sort((left, right) => left.seqPosition - right.seqPosition)
    .flatMap((link) => {
      const stop = stopsById.get(link.stopId);
      return stop ? [{ ...stop, seqPosition: link.seqPosition }] : [];
    });
}
