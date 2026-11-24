"use client";

import { useState } from "react";
import BusCapacity from "@/components/bus-capacity";
import BusDetails from "@/components/bus-details";
import BusNextStop from "@/components/bus-next-stop";
import MapView from "@/components/map-view";
import type { StopSelection } from "@/components/map";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { demoBuses, demoBusIds, getBusEta, type BusId } from "@/lib/bus-data";
import { demoRoute, routeStops, type StopId } from "@/lib/route-data";

const scrollPane = "min-h-0 overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

export default function InfoExplorer() {
  const [stopSelection, setStopSelection] = useState<StopSelection | null>(null);
  const [selectedBusId, setSelectedBusId] = useState<BusId | null>(null);

  const selectedStop = routeStops.find((stop) => stop.id === stopSelection?.id);
  const arrivals = selectedStop
    ? demoBusIds.flatMap((busId) => {
        const eta = getBusEta(busId, selectedStop.id);
        return eta === undefined ? [] : [{ busId, eta }];
      }).sort((left, right) => left.eta - right.eta)
    : [];

  function toggleStop(id: StopId, source: StopSelection["source"]) {
    if (stopSelection?.id === id) {
      setStopSelection(null);
      return;
    }
    setStopSelection({ id, source });
    setSelectedBusId(null);
  }

  function toggleBus(id: BusId) {
    setSelectedBusId((current) => current === id ? null : id);
  }

  return (
    <main className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,2fr)_minmax(0,3fr)] overflow-hidden sm:max-md:landscape:grid-cols-[minmax(15rem,2fr)_minmax(0,3fr)] sm:max-md:landscape:grid-rows-[minmax(0,1fr)] md:grid-cols-[clamp(18rem,30vw,24rem)_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
      <section
        aria-label="Route map"
        className="relative isolate flex min-h-0 min-w-0 items-center justify-center border-b bg-slate-100 sm:max-md:landscape:col-start-2 sm:max-md:landscape:row-start-1 sm:max-md:landscape:border-b-0 md:col-start-2 md:row-start-1 md:border-b-0"
      >
        <MapView
          stopSelection={stopSelection}
          selectedBusId={selectedBusId}
          onSelectStop={(id) => toggleStop(id, "map")}
          onSelectBus={toggleBus}
        />
      </section>

      <aside
        aria-label="Route explorer"
        className="grid min-h-0 min-w-0 grid-rows-[minmax(0,2fr)_minmax(0,1fr)] gap-2 p-2 wrap-anywhere sm:gap-3 sm:p-3 sm:max-md:landscape:col-start-1 sm:max-md:landscape:row-start-1 sm:max-md:landscape:border-r md:col-start-1 md:row-start-1 md:border-r md:p-4"
      >
        <Card size="sm" className="min-h-0 min-w-0 py-0">
          <Tabs defaultValue="stops" className="min-h-0 flex-1 gap-0">
            <TabsList aria-label="Browse route" className="mx-3 mt-3 w-auto shrink-0 group-data-horizontal/tabs:h-auto">
              <TabsTrigger value="stops" className="h-auto min-h-11">Stops</TabsTrigger>
              <TabsTrigger value="buses" className="h-auto min-h-11">Buses</TabsTrigger>
            </TabsList>

            <TabsContent value="stops" className={`${scrollPane} px-3 py-2`}>
              <ol aria-label="Route stops" className="space-y-2">
                {routeStops.map((stop, index) => (
                  <li key={stop.id}>
                    <Button
                      type="button"
                      aria-pressed={selectedStop?.id === stop.id}
                      variant={selectedStop?.id === stop.id ? "default" : "outline"}
                      onClick={() => toggleStop(stop.id, "list")}
                      className="h-auto min-h-11 w-full justify-start text-left whitespace-normal"
                    >
                      {index + 1}. {stop.name}
                    </Button>
                  </li>
                ))}
              </ol>
            </TabsContent>

            <TabsContent value="buses" className={`${scrollPane} px-3 py-2`}>
              <ul aria-label="Active buses" className="space-y-2">
                {demoBusIds.map((busId) => {
                  const bus = demoBuses[busId];
                  return (
                    <li key={busId}>
                      <Button
                        type="button"
                        aria-pressed={selectedBusId === busId}
                        variant={selectedBusId === busId ? "default" : "outline"}
                        onClick={() => toggleBus(busId)}
                          className="flex h-auto min-h-11 w-full flex-col items-start gap-0.5 px-5 py-2 text-left whitespace-normal"
                      >
                          <span className="flex w-full flex-wrap items-center justify-between gap-x-2">
                            <span className="font-semibold">Bus {busId}</span>
                            <BusCapacity passengerCount={bus.passengerCount} capacity={bus.capacity} />
                        </span>
                          <span className="text-xs"><BusNextStop busId={busId} /></span>
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </TabsContent>
          </Tabs>
        </Card>

        <Card size="sm" className="min-h-0 min-w-0 py-0">
          <section
            key={selectedBusId ?? selectedStop?.id ?? "route"}
            aria-label="Route and bus information"
            tabIndex={0}
            className={`${scrollPane} flex-1 space-y-2 py-3`}
          >
            {selectedBusId ? (
              <BusDetails busId={selectedBusId} />
            ) : selectedStop ? (
              <>
                <CardHeader>
                  <h2 className="text-lg font-semibold">{selectedStop.name}</h2>
                </CardHeader>
                <CardContent>
                  {arrivals.length ? (
                    <>
                      <h3 className="mb-1 font-medium">Arrivals</h3>
                      <ul className="divide-y">
                        {arrivals.map(({ busId, eta }) => (
                          <li key={busId} className="flex flex-wrap justify-between gap-x-2 py-1">
                            <span>Bus {busId} <span className="capitalize text-muted-foreground">· {demoBuses[busId].direction}</span></span>
                            <span>{eta} min</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="text-muted-foreground">No arrivals at this stop.</p>
                  )}
                </CardContent>
              </>
            ) : (
              <CardHeader>
                <h2 className="text-lg font-semibold">{demoRoute.name}</h2>
              </CardHeader>
            )}
          </section>
        </Card>

        <p role="status" className="sr-only">
          {selectedBusId
            ? `Selected bus ${selectedBusId}`
            : selectedStop
              ? `Selected stop ${selectedStop.name}`
              : "Showing route information"}
        </p>
      </aside>
    </main>
  );
}
