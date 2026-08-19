/**
 * Geographic helpers for the globe.
 *
 * Deliberately free of any `three` import: the globe scene runs on the
 * `three/webgpu` build, and pulling `three` in here would ship a second copy of
 * the core just to construct a vector. Callers wrap the result in whichever
 * `Vector3` class they are already using.
 */

export type Point3 = { x: number; y: number; z: number };

/** Convert latitude/longitude to a point on a sphere of the given radius. */
export function latLngToPoint(lat: number, lng: number, radius: number): Point3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return {
    x: -radius * Math.sin(phi) * Math.cos(theta),
    y: radius * Math.cos(phi),
    z: radius * Math.sin(phi) * Math.sin(theta),
  };
}

/** A handful of "connection" cities across the globe. */
export const cities: { name: string; lat: number; lng: number }[] = [
  { name: 'Dar es Salaam', lat: -6.7924, lng: 39.2083 },
  { name: 'Nairobi', lat: -1.2921, lng: 36.8219 },
  { name: 'Lagos', lat: 6.5244, lng: 3.3792 },
  { name: 'Cairo', lat: 30.0444, lng: 31.2357 },
  { name: 'London', lat: 51.5072, lng: -0.1276 },
  { name: 'Dubai', lat: 25.2048, lng: 55.2708 },
  { name: 'New York', lat: 40.7128, lng: -74.006 },
  { name: 'Cape Town', lat: -33.9249, lng: 18.4241 },
  { name: 'Mumbai', lat: 19.076, lng: 72.8777 },
];
