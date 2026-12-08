export type Coordinates = [latitude: number, longitude: number];

function toCoordinates(latitude: number, longitude: number): Coordinates | null {
  const isValid =
    Number.isFinite(latitude) && Number.isFinite(longitude)
    && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
  return isValid ? [latitude, longitude] : null;
}

// Supabase returns PostGIS columns as hex-encoded EWKB, e.g. "0101000020E6100000...".
function parseEwkbHex(hex: string): Coordinates | null {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  if (bytes.length < 21) return null;

  const view = new DataView(bytes.buffer);
  const littleEndian = view.getUint8(0) === 1;
  const type = view.getUint32(1, littleEndian);
  const hasSrid = (type & 0x20000000) !== 0;
  const geometryType = (type & 0x1fffffff) % 1000;
  if (geometryType !== 1) return null; // Only points are supported.

  const offset = hasSrid ? 9 : 5;
  if (bytes.length < offset + 16) return null;

  // PostGIS stores points as (x = longitude, y = latitude).
  const longitude = view.getFloat64(offset, littleEndian);
  const latitude = view.getFloat64(offset + 8, littleEndian);
  return toCoordinates(latitude, longitude);
}

export function parseGeographyPoint(value: unknown): Coordinates | null {
  if (typeof value === "string") {
    const text = value.trim();
    if (text.length % 2 === 0 && /^[0-9a-f]+$/i.test(text)) return parseEwkbHex(text);

    const wkt = /POINT\s*(?:Z|M|ZM)?\s*\(\s*([^\s()]+)\s+([^\s()]+)/i.exec(text);
    return wkt ? toCoordinates(Number(wkt[2]), Number(wkt[1])) : null;
  }

  // GeoJSON, e.g. when the column is read through ST_AsGeoJSON.
  if (value && typeof value === "object" && "coordinates" in value && Array.isArray(value.coordinates)) {
    const [longitude, latitude] = value.coordinates;
    return typeof longitude === "number" && typeof latitude === "number"
      ? toCoordinates(latitude, longitude)
      : null;
  }

  return null;
}
