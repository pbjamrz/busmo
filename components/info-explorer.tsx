// "use client";

// import { useCallback, useEffect, useState } from "react";
// import { BusFront, MapPin, MapPinned } from "lucide-react";
// import BusCapacityStatus from "@/components/bus-capacity-status";
// import BusDetails from "@/components/bus-details";
// import BusNextStop from "@/components/bus-next-stop";
// import MapView from "@/components/map-view";
// import type { StopSelection } from "@/components/map";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader } from "@/components/ui/card";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { demoBuses, demoBusIds, getBusEta, type BusId } from "@/lib/bus-data";
// import type { CapacityStatus } from "@/lib/capacity-reports";
// import { demoRoute, routeStops, type RouteStop } from "@/lib/route-data";
// import { getBusStops } from "@/lib/stop-data";

// const scrollPane = "min-h-0 overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";
// type CapacityByBus = Partial<Record<BusId, CapacityStatus>>;

// export default function InfoExplorer() {
//   const [databaseStops, setDatabaseStops] = useState<RouteStop[] | null>(null);
//   const [stopSelection, setStopSelection] = useState<StopSelection | null>(null);
//   const [selectedBusId, setSelectedBusId] = useState<BusId | null>(null);
//   const [capacityByBus, setCapacityByBus] = useState<CapacityByBus>({});

//   useEffect(() => {
//     const controller = new AbortController();

//     async function loadStops() {
//       try {
//         const stops = await getBusStops(controller.signal);
//         if (controller.signal.aborted || stops.length === 0) return;

//         setDatabaseStops(stops);
//         setStopSelection((current) => current && stops.some(({ id }) => id === current.id) ? current : null);
//       } catch {
//         // Keep the demo route available while the database is unavailable.
//       }
//     }

//     void loadStops();
//     return () => controller.abort();
//   }, []);

//   useEffect(() => {
//     const controller = new AbortController();

//     async function loadCapacityStatuses() {
//       try {
//         const response = await fetch("/api/buses/capacity", { signal: controller.signal, cache: "no-store" });
//         if (!response.ok) return;
//         const { statuses }: { statuses: CapacityByBus } = await response.json();
//         if (!controller.signal.aborted) {
//           // A report can finish while the initial status request is in flight.
//           setCapacityByBus((current) => ({ ...statuses, ...current }));
//         }
//       } catch {
//         // Keep the fixture statuses while the server is unavailable.
//       }
//     }

//     void loadCapacityStatuses();
//     return () => controller.abort();
//   }, []);

//   const updateCapacityStatus = useCallback((busId: BusId, status: CapacityStatus) => {
//     setCapacityByBus((current) => ({ ...current, [busId]: status }));
//   }, []);

//   const stops = databaseStops ?? routeStops;
//   const selectedStop = stops.find((stop) => stop.id === stopSelection?.id);
//   const demoStopId = selectedStop?.demoStopId;
//   const arrivals = demoStopId
//     ? demoBusIds.flatMap((busId) => {
//         const eta = getBusEta(busId, demoStopId);
//         return eta === undefined ? [] : [{ busId, eta }];
//       }).sort((left, right) => left.eta - right.eta)
//     : [];

//   function toggleStop(id: RouteStop["id"], source: StopSelection["source"]) {
//     if (stopSelection?.id === id) {
//       setStopSelection(null);
//       return;
//     }
//     setStopSelection({ id, source });
//     setSelectedBusId(null);
//   }

//   function toggleBus(id: BusId) {
//     setSelectedBusId((current) => current === id ? null : id);
//   }

//   return (
//     <main className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,2fr)_minmax(0,3fr)] overflow-hidden sm:max-md:landscape:grid-cols-[minmax(15rem,2fr)_minmax(0,3fr)] sm:max-md:landscape:grid-rows-[minmax(0,1fr)] md:grid-cols-[clamp(18rem,30vw,24rem)_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
//       <section
//         aria-label="Route map"
//         className="relative isolate flex min-h-0 min-w-0 items-center justify-center border-b bg-slate-100 sm:max-md:landscape:col-start-2 sm:max-md:landscape:row-start-1 sm:max-md:landscape:border-b-0 md:col-start-2 md:row-start-1 md:border-b-0"
//       >
//         <MapView
//           stops={stops}
//           stopSelection={stopSelection}
//           selectedBusId={selectedBusId}
//           onSelectStop={(id) => toggleStop(id, "map")}
//           onSelectBus={toggleBus}
//         />
//       </section>

//       <aside
//         aria-label="Route explorer"
//         className="grid min-h-0 min-w-0 grid-rows-[minmax(0,2fr)_minmax(0,1fr)] gap-2 p-2 wrap-anywhere sm:gap-3 sm:p-3 sm:max-md:landscape:col-start-1 sm:max-md:landscape:row-start-1 sm:max-md:landscape:border-r md:col-start-1 md:row-start-1 md:border-r md:p-4"
//       >
//         <Card size="sm" className="min-h-0 min-w-0 py-0">
//           <Tabs defaultValue="stops" className="min-h-0 flex-1 gap-0">
//             <TabsList aria-label="Browse route" className="mx-3 mt-3 w-auto shrink-0 group-data-horizontal/tabs:h-auto">
//               <TabsTrigger value="stops" className="h-auto min-h-11">
//                 <MapPin aria-hidden="true" />
//                 Stops
//               </TabsTrigger>
//               <TabsTrigger value="buses" className="h-auto min-h-11">
//                 <BusFront aria-hidden="true" />
//                 Buses
//               </TabsTrigger>
//             </TabsList>

//             <TabsContent value="stops" className={`${scrollPane} px-3 py-2`}>
//               <ol aria-label="Route stops" className="space-y-2">
//                 {stops.map((stop, index) => (
//                   <li key={stop.id}>
//                     <Button
//                       type="button"
//                       aria-pressed={selectedStop?.id === stop.id}
//                       variant={selectedStop?.id === stop.id ? "default" : "outline"}
//                       onClick={() => toggleStop(stop.id, "list")}
//                       className="h-auto min-h-11 w-full justify-start text-left whitespace-normal"
//                     >
//                       {index + 1}. {stop.name}
//                     </Button>
//                   </li>
//                 ))}
//               </ol>
//             </TabsContent>

//             <TabsContent value="buses" className={`${scrollPane} px-3 py-2`}>
//               <ul aria-label="Active buses" className="space-y-2">
//                 {demoBusIds.map((busId) => (
//                   <li key={busId}>
//                     <Button
//                       type="button"
//                       aria-pressed={selectedBusId === busId}
//                       variant={selectedBusId === busId ? "default" : "outline"}
//                       onClick={() => toggleBus(busId)}
//                       className="flex h-auto min-h-11 w-full flex-col items-start gap-0.5 px-5 py-2 text-left whitespace-normal"
//                     >
//                       <span className="flex w-full flex-wrap items-center justify-between gap-x-2">
//                         <span className="font-semibold">Bus {busId}</span>
//                         <BusCapacityStatus status={capacityByBus[busId] ?? demoBuses[busId].initialCapacityStatus} />
//                       </span>
//                       <span className="text-xs"><BusNextStop busId={busId} stops={stops} /></span>
//                     </Button>
//                   </li>
//                 ))}
//               </ul>
//             </TabsContent>
//           </Tabs>
//         </Card>

//         <Card size="sm" className="min-h-0 min-w-0 py-0">
//           <section
//             key={selectedBusId ?? selectedStop?.id ?? "route"}
//             aria-label="Route and bus information"
//             tabIndex={0}
//             className={`${scrollPane} flex-1 space-y-2 py-3`}
//           >
//             {selectedBusId ? (
//               <BusDetails
//                 busId={selectedBusId}
//                 stops={stops}
//                 capacityStatus={capacityByBus[selectedBusId] ?? demoBuses[selectedBusId].initialCapacityStatus}
//                 onCapacityStatusChange={updateCapacityStatus}
//               />
//             ) : selectedStop ? (
//               <>
//                 <CardHeader>
//                   <h2 className="text-lg font-semibold">{selectedStop.name}</h2>
//                 </CardHeader>
//                 <CardContent>
//                   <p className="mb-2 text-xs text-muted-foreground">
//                     Lat: {selectedStop.coordinates[0].toFixed(5)}, Lng: {selectedStop.coordinates[1].toFixed(5)}
//                   </p>
//                   {arrivals.length ? (
//                     <>
//                       <h3 className="mb-1 font-medium">Arrivals</h3>
//                       <ul className="divide-y">
//                         {arrivals.map(({ busId, eta }) => (
//                           <li key={busId} className="flex flex-wrap justify-between gap-x-2 py-1">
//                             <span>Bus {busId} <span className="capitalize text-muted-foreground">· {demoBuses[busId].direction}</span></span>
//                             <span>{eta} min</span>
//                           </li>
//                         ))}
//                       </ul>
//                     </>
//                   ) : (
//                     <p className="text-muted-foreground">No arrivals at this stop.</p>
//                   )}
//                 </CardContent>
//               </>
//             ) : (
//               <CardContent className="mx-3 flex min-h-full items-center gap-3 rounded-2xl border border-dashed border-muted-foreground/40 px-3 py-1">
//                 <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-primary">
//                   <MapPinned aria-hidden="true" className="size-5" />
//                 </span>
//                 <div>
//                   <h2 className="font-semibold">{demoRoute.name}</h2>
//                   <p className="text-xs text-muted-foreground">Select a stop or bus on the map or in the list.</p>
//                 </div>
//               </CardContent>
//             )}
//           </section>
//         </Card>

//         <p role="status" className="sr-only">
//           {selectedBusId
//             ? `Selected bus ${selectedBusId}`
//             : selectedStop
//               ? `Selected stop ${selectedStop.name}`
//               : "Select a stop or bus"}
//         </p>
//       </aside>
//     </main>
//   );
// }

"use client";

import { useMemo, useState } from "react";
import { BusFront, MapPin, MapPinned } from "lucide-react";
import BusCapacityStatus from "@/components/bus-capacity-status";
import BusDetails from "@/components/bus-details";
import BusNextStop from "@/components/bus-next-stop";
import MapView from "@/components/map-view";
import type { StopSelection } from "@/components/map";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildRouteStops, useTransitData } from "@/lib/use-transit-data";

const scrollPane = "min-h-0 overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

export default function InfoExplorer() {
  const { status, error, busError, routes, stops, links, buses, updateBusStatus, reload } = useTransitData();
  const [routeChoice, setRouteChoice] = useState<number | null>(null);
  const [stopSelection, setStopSelection] = useState<StopSelection | null>(null);
  const [selectedPlate, setSelectedPlate] = useState<string | null>(null);

  // Route ids start at 0, so compare against null instead of relying on truthiness.
  const route = routes.find(({ id }) => id === routeChoice) ?? routes[0] ?? null;
  const routeId = route?.id ?? null;

  const routeStops = useMemo(
    () => routeId === null ? [] : buildRouteStops(routeId, stops, links),
    [routeId, stops, links],
  );
  const routeBuses = useMemo(
    () => buses.filter((bus) => bus.routeId === routeId),
    [buses, routeId],
  );

  const selectedStop = routeStops.find((stop) => stop.id === stopSelection?.id);
  const selectedBus = routeBuses.find((bus) => bus.plate === selectedPlate);

  // Buses on this route whose next stop is at or before the selected stop.
  const selectedStopIndex = selectedStop ? routeStops.indexOf(selectedStop) : -1;
  const arrivals = routeBuses
    .flatMap((bus) => {
      const nextIndex = routeStops.findIndex(({ id }) => id === bus.nextStopId);
      return nextIndex !== -1 && nextIndex <= selectedStopIndex
        ? [{ bus, stopsAway: selectedStopIndex - nextIndex }]
        : [];
    })
    .sort((left, right) => left.stopsAway - right.stopsAway);

  function chooseRoute(id: number) {
    setRouteChoice(id);
    setStopSelection(null);
    setSelectedPlate(null);
  }

  function toggleStop(id: number, source: StopSelection["source"]) {
    if (stopSelection?.id === id) {
      setStopSelection(null);
      return;
    }
    setStopSelection({ id, source });
    setSelectedPlate(null);
  }

  function toggleBus(plate: string) {
    setSelectedPlate((current) => current === plate ? null : plate);
  }

  return (
    <main className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,2fr)_minmax(0,3fr)] overflow-hidden sm:max-md:landscape:grid-cols-[minmax(15rem,2fr)_minmax(0,3fr)] sm:max-md:landscape:grid-rows-[minmax(0,1fr)] md:grid-cols-[clamp(18rem,30vw,24rem)_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
      <section
        aria-label="Route map"
        className="relative isolate flex min-h-0 min-w-0 items-center justify-center border-b bg-slate-100 sm:max-md:landscape:col-start-2 sm:max-md:landscape:row-start-1 sm:max-md:landscape:border-b-0 md:col-start-2 md:row-start-1 md:border-b-0"
      >
        <MapView
          stops={routeStops}
          buses={routeBuses}
          stopSelection={stopSelection}
          selectedPlate={selectedBus?.plate ?? null}
          onSelectStop={(id) => toggleStop(id, "map")}
          onSelectBus={toggleBus}
        />
      </section>

      <aside
        aria-label="Route explorer"
        className="grid min-h-0 min-w-0 grid-rows-[minmax(0,2fr)_minmax(0,1fr)] gap-2 p-2 wrap-anywhere sm:gap-3 sm:p-3 sm:max-md:landscape:col-start-1 sm:max-md:landscape:row-start-1 sm:max-md:landscape:border-r md:col-start-1 md:row-start-1 md:border-r md:p-4"
      >
        <Card size="sm" className="min-h-0 min-w-0 py-0">
          {routes.length > 1 && (
            <div role="group" aria-label="Route" className="mx-3 mt-3 grid shrink-0 grid-cols-2 gap-2">
              {routes.map(({ id, name }) => (
                <Button
                  key={id}
                  type="button"
                  size="sm"
                  aria-pressed={routeId === id}
                  variant={routeId === id ? "default" : "outline"}
                  onClick={() => chooseRoute(id)}
                  className="h-auto min-h-11 justify-start px-2 text-left text-xs whitespace-normal"
                >
                  {name}
                </Button>
              ))}
            </div>
          )}

          <Tabs defaultValue="stops" className="min-h-0 flex-1 gap-0">
            <TabsList aria-label="Browse route" className="mx-3 mt-3 w-auto shrink-0 group-data-horizontal/tabs:h-auto">
              <TabsTrigger value="stops" className="h-auto min-h-11">
                <MapPin aria-hidden="true" />
                Stops
              </TabsTrigger>
              <TabsTrigger value="buses" className="h-auto min-h-11">
                <BusFront aria-hidden="true" />
                Buses
              </TabsTrigger>
            </TabsList>

            <TabsContent value="stops" className={`${scrollPane} px-3 py-2`}>
              {status === "loading" && <p role="status" className="text-muted-foreground">Loading stops…</p>}
              {status === "error" && (
                <div className="space-y-2">
                  <p role="alert" className="text-destructive">{error}</p>
                  <Button type="button" variant="outline" className="min-h-11" onClick={reload}>Retry</Button>
                </div>
              )}
              {status === "ready" && routeStops.length === 0 && (
                <div className="space-y-1 text-muted-foreground">
                  <p>No stops found for {route ? `route ${route.id}` : "any route"}.</p>
                  <p className="text-xs">
                    Loaded from the database: {routes.length} route(s), {stops.length} usable bus_stop row(s),{" "}
                    {links.length} route_stop row(s). A table showing 0 is usually missing a select policy for
                    the anon role, or its rows could not be read (see the browser console).
                  </p>
                </div>
              )}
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
              {busError && (
                <p role="status" className="mb-2 text-xs text-muted-foreground">
                  Live updates are unavailable. Showing the last known positions.
                </p>
              )}
              {status === "ready" && routeBuses.length === 0 && (
                <div className="space-y-1 text-muted-foreground">
                  <p>No buses are running on this route.</p>
                  <p className="text-xs">
                    {buses.length === 0
                      ? "The bus table returned 0 rows. If it has data, it is likely missing a select policy for the anon role."
                      : `${buses.length} bus(es) found in total, on other routes. Switch routes above to see them.`}
                  </p>
                </div>
              )}
              <ul aria-label="Active buses" className="space-y-2">
                {routeBuses.map((bus) => (
                  <li key={bus.plate}>
                    <Button
                      type="button"
                      aria-pressed={selectedBus?.plate === bus.plate}
                      variant={selectedBus?.plate === bus.plate ? "default" : "outline"}
                      onClick={() => toggleBus(bus.plate)}
                      className="flex h-auto min-h-11 w-full flex-col items-start gap-0.5 px-5 py-2 text-left whitespace-normal"
                    >
                      <span className="flex w-full flex-wrap items-center justify-between gap-x-2">
                        <span className="font-semibold">Bus {bus.plate}</span>
                        <BusCapacityStatus status={bus.seatingStatus} />
                      </span>
                      <span className="text-xs">Next: <BusNextStop bus={bus} stops={routeStops} /></span>
                    </Button>
                  </li>
                ))}
              </ul>
            </TabsContent>
          </Tabs>
        </Card>

        <Card size="sm" className="min-h-0 min-w-0 py-0">
          <section
            key={selectedBus?.plate ?? selectedStop?.id ?? "route"}
            aria-label="Route and bus information"
            tabIndex={0}
            className={`${scrollPane} flex-1 space-y-2 py-3`}
          >
            {selectedBus ? (
              <BusDetails bus={selectedBus} stops={routeStops} onCapacityStatusChange={updateBusStatus} />
            ) : selectedStop ? (
              <>
                <CardHeader>
                  <h2 className="text-lg font-semibold">{selectedStop.name}</h2>
                </CardHeader>
                <CardContent>
                  <p className="mb-2 text-xs text-muted-foreground">
                    Lat: {selectedStop.coordinates[0].toFixed(5)}, Lng: {selectedStop.coordinates[1].toFixed(5)}
                  </p>
                  {arrivals.length ? (
                    <>
                      <h3 className="mb-1 font-medium">Buses heading here</h3>
                      <ul className="divide-y">
                        {arrivals.map(({ bus, stopsAway }) => (
                          <li key={bus.plate} className="flex flex-wrap justify-between gap-x-2 py-1">
                            <span>Bus {bus.plate}</span>
                            <span>
                              {stopsAway === 0 ? "Next stop" : `${stopsAway} ${stopsAway === 1 ? "stop" : "stops"} away`}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="text-muted-foreground">No buses are heading to this stop.</p>
                  )}
                </CardContent>
              </>
            ) : (
              <CardContent className="mx-3 flex min-h-full items-center gap-3 rounded-2xl border border-dashed border-muted-foreground/40 px-3 py-1">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-primary">
                  <MapPinned aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h2 className="font-semibold">{route?.name ?? "BusMo"}</h2>
                  <p className="text-xs text-muted-foreground">Select a stop or bus on the map or in the list.</p>
                </div>
              </CardContent>
            )}
          </section>
        </Card>

        <p role="status" className="sr-only">
          {selectedBus
            ? `Selected bus ${selectedBus.plate}`
            : selectedStop
              ? `Selected stop ${selectedStop.name}`
              : "Select a stop or bus"}
        </p>
      </aside>
    </main>
  );
}