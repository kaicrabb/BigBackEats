export interface Coordinates {
  lat: number;
  lng: number;
}

/**
 * Parses a PostGIS EWKB hex Point string (e.g. `0101000020E6100000...`)
 * or GeoJSON Point object into `{ lat, lng }`.
 */
export function parsePostgisPoint(value: unknown): Coordinates | null {
  if (!value) return null;

  if (
    typeof value === "object" &&
    value !== null &&
    "coordinates" in value &&
    Array.isArray((value as { coordinates: unknown }).coordinates)
  ) {
    const coords = (value as { coordinates: number[] }).coordinates;
    if (coords.length >= 2 && Number.isFinite(coords[0]) && Number.isFinite(coords[1])) {
      return { lng: coords[0], lat: coords[1] };
    }
    return null;
  }

  if (typeof value !== "string") return null;
  const hex = value.trim();
  if (!/^[0-9a-fA-F]+$/.test(hex) || hex.length < 42) {
    return null;
  }

  try {
    const byteLength = hex.length / 2;
    const buffer = new ArrayBuffer(byteLength);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < byteLength; i++) {
      bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }

    const view = new DataView(buffer);
    const littleEndian = view.getUint8(0) === 1;
    const wkbType = view.getUint32(1, littleEndian);
    const hasSrid = (wkbType & 0x20000000) !== 0;
    const offset = hasSrid ? 9 : 5;

    if (offset + 16 > byteLength) return null;

    const lng = view.getFloat64(offset, littleEndian);
    const lat = view.getFloat64(offset + 8, littleEndian);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return { lat, lng };
  } catch {
    return null;
  }
}

export const OMAHA_CENTER: Coordinates = {
  lat: 41.2565,
  lng: -95.9345,
};
