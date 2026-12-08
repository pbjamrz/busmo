// import { demoBuses, demoBusIds, type BusId } from "@/lib/bus-data";
// import type { CapacityReport, CapacityStatus } from "@/lib/capacity-reports";

// const previousStatuses = {
//   B01: ["Standing only", "Full"],
//   B02: ["Available seats", "Full"],
//   B03: ["Full", "Standing only"],
// } satisfies Record<BusId, CapacityStatus[]>;

// const seedTimes = [
//   "2025-11-15T06:20:00.000Z",
//   "2025-11-15T06:10:00.000Z",
//   "2025-11-15T06:00:00.000Z",
// ];

// // Share the seeded history across route handlers for the lifetime of this process.
// const server = globalThis as typeof globalThis & {
//   busmoCapacityReports?: Map<BusId, CapacityReport[]>;
// };
// const reportsByBus = server.busmoCapacityReports ??= new Map<BusId, CapacityReport[]>(demoBusIds.map((busId) => [
//   busId,
//   [demoBuses[busId].initialCapacityStatus, ...previousStatuses[busId]].map((status, index) => ({
//     id: seedTimes.length - index,
//     status,
//     reportedAt: seedTimes[index],
//   })),
// ]));

// export function getCapacityReports(busId: BusId): readonly CapacityReport[] {
//   return reportsByBus.get(busId) ?? [];
// }

// export function getCurrentCapacityStatuses() {
//   return Object.fromEntries(demoBusIds.map((busId) => [
//     busId,
//     getCapacityReports(busId)[0]?.status ?? demoBuses[busId].initialCapacityStatus,
//   ]));
// }

// export function addCapacityReport(busId: BusId, status: CapacityStatus) {
//   const history = getCapacityReports(busId);
//   const report: CapacityReport = {
//     id: (history[0]?.id ?? 0) + 1,
//     status,
//     reportedAt: new Date().toISOString(),
//   };
//   const reports = [report, ...history];
//   reportsByBus.set(busId, reports);
//   return reports;
// }

import type { CapacityReport, CapacityStatus } from "@/lib/capacity-reports";
import { getServerSupabaseClient } from "./supabase";

// The database has no report-history table, so history is kept in memory for the
// lifetime of this server process. The current status itself lives in bus.seating_status.
const server = globalThis as typeof globalThis & {
  busmoCapacityReports?: Map<string, CapacityReport[]>;
};
const reportsByPlate = server.busmoCapacityReports ??= new Map<string, CapacityReport[]>();

export function getCapacityReports(plate: string): readonly CapacityReport[] {
  return reportsByPlate.get(plate) ?? [];
}

type SaveResult =
  | { ok: true; reports: CapacityReport[] }
  | { ok: false; status: number; error: string };

export async function saveCapacityReport(plate: string, status: CapacityStatus): Promise<SaveResult> {
  const supabase = getServerSupabaseClient();
  if (!supabase) return { ok: false, status: 503, error: "Database is not configured." };

  const { data, error } = await supabase
    .from("bus")
    .update({ seating_status: status })
    .eq("plate", plate)
    .select("plate");
  if (error) return { ok: false, status: 502, error: "Could not update the bus in the database." };
  if (!data?.length) return { ok: false, status: 404, error: "Bus not found, or updates are not allowed for it." };

  const history = getCapacityReports(plate);
  const report: CapacityReport = {
    id: (history[0]?.id ?? 0) + 1,
    status,
    reportedAt: new Date().toISOString(),
  };
  const reports = [report, ...history];
  reportsByPlate.set(plate, reports);
  return { ok: true, reports };
}
