// import type { CapacityStatus } from "@/lib/capacity-reports";

// const colors = {
//   "Available seats": "bg-green-600",
//   "Standing only": "bg-orange-600",
//   Full: "bg-red-600",
// } satisfies Record<CapacityStatus, string>;

// export default function BusCapacityStatus({ status }: { status: CapacityStatus }) {
//   return (
//     <span className="inline-flex items-center gap-1.5 text-xs font-medium">
//       <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ring-1 ring-white/75 ${colors[status]}`} />
//       {status}
//     </span>
//   );
// }

import { capacityLabel, type CapacityStatus } from "@/lib/capacity-reports";

const colors: Record<string, string> = {
  "seating available": "bg-green-600",
  "standing only": "bg-orange-600",
  full: "bg-red-600",
};

export default function BusCapacityStatus({ status }: { status: CapacityStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
      <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ring-1 ring-white/75 ${colors[status] ?? "bg-slate-400"}`} />
      {capacityLabel(status)}
    </span>
  );
}
