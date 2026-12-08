import { IdCard, MapPin } from "lucide-react";
import BusCapacityStatus from "@/components/bus-capacity-status";
import BusNextStop from "@/components/bus-next-stop";
import CapacityReports from "@/components/capacity-reports";
import { CardContent, CardHeader } from "@/components/ui/card";
import { demoBuses, type BusId } from "@/lib/bus-data";
import type { CapacityStatus } from "@/lib/capacity-reports";
import type { RouteStop } from "@/lib/route-data";

export default function BusDetails({
  busId,
  stops,
  capacityStatus,
  onCapacityStatusChange,
}: {
  busId: BusId;
  stops: RouteStop[];
  capacityStatus: CapacityStatus;
  onCapacityStatusChange: (busId: BusId, status: CapacityStatus) => void;
}) {
  const bus = demoBuses[busId];

  return (
    <>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Bus {busId}</h2>
        <CapacityReports busId={busId} onCapacityStatusChange={onCapacityStatusChange} />
      </CardHeader>
      <CardContent className="space-y-3">
        <BusCapacityStatus status={capacityStatus} />
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2">
          <dt className="flex items-center gap-2 text-muted-foreground">
            <IdCard aria-hidden="true" className="size-4 shrink-0" />
            Plate number
          </dt>
          <dd>{bus.plateNumber}</dd>
          <dt className="flex items-center gap-2 text-muted-foreground">
            <MapPin aria-hidden="true" className="size-4 shrink-0" />
            Next stop
          </dt>
          <dd><BusNextStop busId={busId} stops={stops} /></dd>
        </dl>
      </CardContent>
    </>
  );
}
