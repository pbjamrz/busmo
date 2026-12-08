// export const capacityStatuses = ["Available seats", "Standing only", "Full"] as const;

// export type CapacityStatus = (typeof capacityStatuses)[number];

// export type CapacityReport = {
//   id: number;
//   status: CapacityStatus;
//   reportedAt: string;
// };

// export function isCapacityStatus(value: unknown): value is CapacityStatus {
//   return capacityStatuses.some((status) => status === value);
// }

// Values of the `seating_status` enum on bus.seating_status.
// Edit this list if your enum uses different labels.
export const capacityStatuses = ["seating available", "standing only", "full"] as const;

// The column is a database enum, so unknown values are displayed as-is.
export type CapacityStatus = string;

export type CapacityReport = {
  id: number;
  status: CapacityStatus;
  reportedAt: string;
};

const labels: Record<string, string> = {
  "seating available": "Available seats",
  "standing only": "Standing only",
  full: "Full",
};

export function capacityLabel(status: CapacityStatus) {
  return labels[status] ?? (status || "Unknown");
}

export function isCapacityStatus(value: unknown): value is CapacityStatus {
  return capacityStatuses.some((status) => status === value);
}
