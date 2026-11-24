import { getCapacityStatus } from "@/lib/bus-data";

const statusColors = {
  Available: "bg-green-600",
  Busy: "bg-orange-600",
  Full: "bg-red-600",
};

export default function BusCapacity({
  passengerCount,
  capacity,
  showMeter = false,
}: {
  passengerCount: number;
  capacity: number;
  showMeter?: boolean;
}) {
  const status = getCapacityStatus({ passengerCount, capacity });
  const color = statusColors[status];
  const summary = (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium whitespace-nowrap tabular-nums">
      <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ring-1 ring-white/75 ${color}`} />
      {passengerCount}/{capacity}
    </span>
  );

  if (!showMeter) return summary;

  return (
    <div className="space-y-2 rounded-2xl border bg-muted/40 px-3 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span className="font-medium">Capacity</span>
        {summary}
      </div>
      <div
        role="meter"
        aria-label="Passenger count"
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-valuenow={passengerCount}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div className={`h-full rounded-full ${color}`} style={{ width: `${passengerCount / capacity * 100}%` }} />
      </div>
      <p className="text-xs text-muted-foreground">{capacity - passengerCount} spaces left</p>
    </div>
  );
}
