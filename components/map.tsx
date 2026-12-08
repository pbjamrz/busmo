import { useEffect, useMemo, useRef, useState } from "react";
import { divIcon, DomEvent, type FitBoundsOptions, type LeafletKeyboardEvent, type Map as LeafletMap, type Marker as LeafletMarker } from "leaflet";
import { House } from "lucide-react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { Button } from "@/components/ui/button";
import { demoBuses, demoBusIds, type BusId } from "@/lib/bus-data";
import { demoRoute, routeStops, type Coordinates, type RouteStop } from "@/lib/route-data";

const boundsOptions: FitBoundsOptions = { padding: [32, 32], animate: false };

export type StopSelection = {
  id: RouteStop["id"];
  source: "list" | "map";
};

export type MapProps = {
  stops: RouteStop[];
  stopSelection: StopSelection | null;
  selectedBusId: BusId | null;
  onSelectStop: (stopId: RouteStop["id"]) => void;
  onSelectBus: (busId: BusId) => void;
};

function activateMarker({ originalEvent }: LeafletKeyboardEvent) {
  const { key, target, repeat } = originalEvent;
  if (key !== "Enter" && key !== " ") return;

  originalEvent.preventDefault();
  if (!repeat && target instanceof HTMLElement) target.click();
}

const markerActivationEvents = {
  // Rapid taps toggle the marker without triggering the map's double-click zoom.
  dblclick: DomEvent.stopPropagation,
  keydown: activateMarker,
};

function StopMarker({
  stop,
  number,
  selection,
  onSelect,
}: {
  stop: RouteStop;
  number: number;
  selection: StopSelection | null;
  onSelect: (stopId: RouteStop["id"]) => void;
}) {
  const map = useMap();
  const marker = useRef<LeafletMarker>(null);

  useEffect(() => {
    if (!selection) {
      marker.current?.closePopup();
    } else if (selection.source === "list") {
      map.panTo(stop.coordinates, { animate: false });
      marker.current?.openPopup();
    }
  }, [map, selection, stop.coordinates]);

  return (
    <Marker
      ref={marker}
      position={stop.coordinates}
      title={`${number}. ${stop.name}`}
      icon={divIcon({
        className: selection ? "stop-marker is-selected" : "stop-marker",
        html: String(number),
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        popupAnchor: [0, -22],
      })}
      eventHandlers={{
        ...markerActivationEvents,
        click: () => onSelect(stop.id),
      }}
    >
      <Popup className="stop-popup" maxWidth={220} autoPanPadding={[16, 16]}>
        <strong className="block pr-6 font-semibold">{stop.name}</strong>
        <span className="block pr-6 text-xs text-muted-foreground">
          Lat: {stop.coordinates[0].toFixed(5)}, Lng: {stop.coordinates[1].toFixed(5)}
        </span>
      </Popup>
    </Marker>
  );
}

function MapViewport({ bounds, closeStopPopup }: { bounds: Coordinates[]; closeStopPopup: boolean }) {
  const map = useMap();
  const previousBounds = useRef(bounds);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ debounceMoveend: true });
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (previousBounds.current === bounds) return;
    previousBounds.current = bounds;
    map.fitBounds(bounds, boundsOptions);
  }, [bounds, map]);

  useEffect(() => {
    if (closeStopPopup) map.closePopup();
  }, [map, closeStopPopup]);

  return null;
}

export default function Map({
  stops,
  stopSelection,
  selectedBusId,
  onSelectStop,
  onSelectBus,
}: MapProps) {
  const map = useRef<LeafletMap>(null);
  const [hasTileError, setHasTileError] = useState(false);
  const stopPositions = useMemo(() => stops.map(({ coordinates }) => coordinates), [stops]);
  const routePositions = stops === routeStops ? demoRoute.geometry : stopPositions;
  const routeBounds = useMemo(() => [...routePositions, ...stopPositions], [routePositions, stopPositions]);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Fit route"
        title="Fit route"
        className="absolute right-3 top-3 z-[800] size-11 shadow-sm"
        onClick={() => {
          map.current?.closePopup();
          map.current?.fitBounds(routeBounds, boundsOptions);
        }}
      >
        <House aria-hidden="true" className="size-5" />
      </Button>
      <MapContainer
        ref={map}
        bounds={routeBounds}
        boundsOptions={boundsOptions}
        trackResize={false}
        scrollWheelZoom={false}
        zoomAnimation={false}
        fadeAnimation={false}
        className="absolute inset-0"
      >
        <MapViewport bounds={routeBounds} closeStopPopup={stopSelection === null || selectedBusId !== null} />
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19}
          eventHandlers={{ tileerror: () => setHasTileError(true) }}
        />
        {hasTileError && (
          <p role="status" className="pointer-events-none absolute bottom-8 left-3 right-3 z-[1000] rounded-lg border bg-accent px-3 py-1 text-accent-foreground">
            Map tiles could not load. Check your internet connection and reload the page.
          </p>
        )}
        <Polyline
          positions={routePositions}
          pathOptions={{ color: demoRoute.color, weight: 5 }}
        />

        {stops.map((stop, index) => (
          <StopMarker
            key={stop.id}
            stop={stop}
            number={index + 1}
            selection={stopSelection?.id === stop.id ? stopSelection : null}
            onSelect={onSelectStop}
          />
        ))}

        {demoBusIds.map((busId) => {
          const { coordinates, plateNumber } = demoBuses[busId];
          const isSelected = selectedBusId === busId;
          const label = document.createElement("span");
          label.textContent = plateNumber.slice(-3);

          return (
            <Marker
              key={busId}
              position={coordinates}
              title={`Bus ${busId}, plate ${plateNumber}`}
              zIndexOffset={isSelected ? 300 : 150}
              icon={divIcon({
                className: isSelected ? "bus-marker is-selected" : "bus-marker",
                html: label,
                iconSize: [44, 44],
                iconAnchor: [22, 22],
              })}
              eventHandlers={{
                ...markerActivationEvents,
                click: () => onSelectBus(busId),
              }}
            />
          );
        })}
      </MapContainer>
    </>
  );
}
