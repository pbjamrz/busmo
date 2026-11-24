import dynamic from "next/dynamic";
import type { MapProps } from "./map";

const Map = dynamic(() => import("./map"), {
  ssr: false,
  loading: () => <p role="status">Loading map...</p>,
});

export default function MapView(props: MapProps) {
  return <Map {...props} />;
}
