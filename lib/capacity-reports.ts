export const capacityStatuses = ["Available seats", "Standing only", "Full"] as const;

export type CapacityStatus = (typeof capacityStatuses)[number];

export type CapacityReport = {
  id: number;
  status: CapacityStatus;
  reportedAt: string;
};

export function isCapacityStatus(value: unknown): value is CapacityStatus {
  return capacityStatuses.some((status) => status === value);
}
