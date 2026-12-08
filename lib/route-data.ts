export type Coordinates = [latitude: number, longitude: number];

type Stop = {
  name: string;
  description: string;
  coordinates: Coordinates;
};

const stopsById = {
  "imatong-court": {
    name: "Imatong Court",
    description: "Sample stop",
    coordinates: [14.514, 121.242],
  },
  "savemore-market": {
    name: "Savemore Market",
    description: "Sample stop",
    coordinates: [14.518, 121.247],
  },
  "petron-station": {
    name: "Petron Station",
    description: "Sample stop",
    coordinates: [14.522, 121.253],
  },
  "jollibee-baras": {
    name: "Jollibee Baras",
    description: "Sample stop",
    coordinates: [14.526, 121.259],
  },
  sagbat: {
    name: "Sagbat",
    description: "Sample stop",
    coordinates: [14.531, 121.249],
  },
  "tomas-claudio-colleges": {
    name: "Tomas Claudio Colleges",
    description: "Sample stop",
    coordinates: [14.524, 121.243],
  },
} satisfies Record<string, Stop>;

export type StopId = keyof typeof stopsById;

export type RouteStop = {
  id: string;
  name: string;
  coordinates: Coordinates;
  demoStopId?: StopId;
};

type Route = {
  id: string;
  name: string;
  color: string;
  stopIds: StopId[];
  geometry: Coordinates[];
};

// The stop locations and route line use illustrative coordinates.
export const demoRoute = {
  id: "rizal-bus-route" as const,
  name: "Rizal Bus Route",
  color: "rgb(37 99 235 / 0.84)",
  stopIds: [
    "imatong-court",
    "savemore-market",
    "petron-station",
    "jollibee-baras",
    "sagbat",
    "tomas-claudio-colleges",
  ],
  geometry: [
    [14.514, 121.242],
    [14.518, 121.247],
    [14.522, 121.253],
    [14.526, 121.259],
    [14.531, 121.249],
    [14.524, 121.243],
  ],
} satisfies Route;

export const routeStops = demoRoute.stopIds.map((id) => ({
  id,
  demoStopId: id,
  ...stopsById[id],
}));
