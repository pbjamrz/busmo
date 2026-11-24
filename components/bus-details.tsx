import BusCapacity from "@/components/bus-capacity";
import BusNextStop from "@/components/bus-next-stop";
import { CardContent, CardHeader } from "@/components/ui/card";
import { demoBuses, type BusId } from "@/lib/bus-data";

export default function BusDetails({ busId }: { busId: BusId }) {
  const bus = demoBuses[busId];

  return (
    <>
      <CardHeader>
        <h2 className="text-lg font-semibold">Bus {busId}</h2>
      </CardHeader>
      <CardContent className="space-y-3">
        <BusCapacity passengerCount={bus.passengerCount} capacity={bus.capacity} showMeter />
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2">
          <dt className="text-muted-foreground">Plate number</dt><dd>{bus.plateNumber}</dd>
          <dt className="text-muted-foreground">Direction</dt><dd className="capitalize">{bus.direction}</dd>
          <dt className="text-muted-foreground">Next stop</dt><dd><BusNextStop busId={busId} /></dd>
        </dl>
      </CardContent>
    </>
  );
}
