// import { IdCard, MapPin } from "lucide-react";
// import BusCapacityStatus from "@/components/bus-capacity-status";
// import BusNextStop from "@/components/bus-next-stop";
// import CapacityReports from "@/components/capacity-reports";
// import { CardContent, CardHeader } from "@/components/ui/card";
// import { demoBuses, type BusId } from "@/lib/bus-data";
// import type { CapacityStatus } from "@/lib/capacity-reports";
// import type { RouteStop } from "@/lib/route-data";

// export default function BusDetails({
//   busId,
//   stops,
//   capacityStatus,
//   onCapacityStatusChange,
// }: {
//   busId: BusId;
//   stops: RouteStop[];
//   capacityStatus: CapacityStatus;
//   onCapacityStatusChange: (busId: BusId, status: CapacityStatus) => void;
// }) {
//   const bus = demoBuses[busId];

//   return (
//     <>
//       <CardHeader className="flex flex-wrap items-center justify-between gap-2">
//         <h2 className="text-lg font-semibold">Bus {busId}</h2>
//         <CapacityReports busId={busId} onCapacityStatusChange={onCapacityStatusChange} />
//       </CardHeader>
//       <CardContent className="space-y-3">
//         <BusCapacityStatus status={capacityStatus} />
//         <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2">
//           <dt className="flex items-center gap-2 text-muted-foreground">
//             <IdCard aria-hidden="true" className="size-4 shrink-0" />
//             Plate number
//           </dt>
//           <dd>{bus.plateNumber}</dd>
//           <dt className="flex items-center gap-2 text-muted-foreground">
//             <MapPin aria-hidden="true" className="size-4 shrink-0" />
//             Next stop
//           </dt>
//           <dd><BusNextStop busId={busId} stops={stops} /></dd>
//         </dl>
//       </CardContent>
//     </>
//   );
// }

import { Clock, CornerDownRight, IdCard, MapPin } from "lucide-react";
import BusCapacityStatus from "@/components/bus-capacity-status";
import BusNextStop, { getNextStops } from "@/components/bus-next-stop";
import CapacityReports from "@/components/capacity-reports";
import { CardContent, CardHeader } from "@/components/ui/card";
import type { Bus } from "@/lib/bus-data";
import type { CapacityStatus } from "@/lib/capacity-reports";
import type { RouteStop } from "@/lib/route-data";

const formatTime = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "medium" });

export default function BusDetails({
  bus,
  stops,
  onCapacityStatusChange,
}: {
  bus: Bus;
  stops: RouteStop[];
  onCapacityStatusChange: (plate: string, status: CapacityStatus) => void;
}) {
  const { next, following } = getNextStops(bus, stops);

  return (
    <>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Bus {bus.plate}</h2>
        <CapacityReports plate={bus.plate} onCapacityStatusChange={onCapacityStatusChange} />
      </CardHeader>
      <CardContent className="space-y-3">
        <BusCapacityStatus status={bus.seatingStatus} />
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2">
          <dt className="flex items-center gap-2 text-muted-foreground">
            <IdCard aria-hidden="true" className="size-4 shrink-0" />
            Plate number
          </dt>
          <dd>{bus.plate}</dd>
          <dt className="flex items-center gap-2 text-muted-foreground">
            <MapPin aria-hidden="true" className="size-4 shrink-0" />
            Next stop
          </dt>
          <dd><BusNextStop bus={bus} stops={stops} /></dd>
          {next && (
            <>
              <dt className="flex items-center gap-2 text-muted-foreground">
                <CornerDownRight aria-hidden="true" className="size-4 shrink-0" />
                After that
              </dt>
              <dd>{following?.name ?? "End of route"}</dd>
            </>
          )}
          {bus.updatedAt && (
            <>
              <dt className="flex items-center gap-2 text-muted-foreground">
                <Clock aria-hidden="true" className="size-4 shrink-0" />
                Updated
              </dt>
              <dd>
                <time dateTime={bus.updatedAt}>{formatTime.format(new Date(bus.updatedAt))}</time>
              </dd>
            </>
          )}
        </dl>
        {!bus.coordinates && (
          <p className="text-xs text-muted-foreground">This bus has not reported a location yet.</p>
        )}
      </CardContent>
    </>
  );
}
