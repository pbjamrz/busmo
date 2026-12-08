// import { routeStops, type RouteStop } from "./route-data";
// import { getSupabaseClient } from "./supabase";

// function normalizeName(name: string) {
//   return name.trim().replace(/\s+/g, " ").toLowerCase();
// }

// export async function getBusStops(signal: AbortSignal): Promise<RouteStop[]> {
//   const supabase = getSupabaseClient();
//   if (!supabase) return [];

//   const { data, error } = await supabase.rpc("get_bus_stops_geo").abortSignal(signal);
//   if (error) throw error;
//   if (!Array.isArray(data)) return [];

//   const demoIdsByName = new Map(
//     routeStops.map(({ name, demoStopId }) => [normalizeName(name), demoStopId]),
//   );
//   const stops: RouteStop[] = [];

//   for (const row of data) {
//     if (
//       !row || typeof row.name !== "string" || !Number.isInteger(row.id)
//       || !Number.isFinite(row.latitude) || !Number.isFinite(row.longitude)
//     ) continue;

//     const name = row.name.trim();
//     if (!name) continue;

//     // Keep matching demo IDs so existing selections and bus ETAs still work.
//     const normalizedName = normalizeName(name);
//     const demoStopId = demoIdsByName.get(normalizedName);
//     demoIdsByName.delete(normalizedName);

//     stops.push({
//       id: demoStopId ?? `supabase:${row.id}`,
//       demoStopId,
//       name,
//       coordinates: [row.latitude, row.longitude],
//     });
//   }

//   return stops;
// }

import { parseGeographyPoint, type Coordinates } from "./geo";
import { requireSupabaseClient } from "./supabase";

// Row shape of the `bus_stop` table: id (int4), name (text), location (geography).
export type Stop = {
  id: number;
  name: string;
  coordinates: Coordinates;
};

export async function getBusStops(signal: AbortSignal): Promise<Stop[]> {
  const { data, error } = await requireSupabaseClient()
    .from("bus_stop")
    .select("id, name, location")
    .order("id")
    .abortSignal(signal);
  if (error) throw error;

  const stops: Stop[] = [];
  for (const row of data ?? []) {
    const coordinates = parseGeographyPoint(row.location);
    if (!Number.isInteger(row.id) || typeof row.name !== "string" || !coordinates) continue;
    stops.push({ id: row.id, name: row.name.trim(), coordinates });
  }
  return stops;
}
