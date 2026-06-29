import * as turf from '@turf/turf';

import type { GeoJsonPolygon, GeometryValidation, LatLngPoint, Potrero } from './types';

const EPSILON = 0.0000001;
const asTurf = (polygon: GeoJsonPolygon) => polygon as any;

function samePoint(a: number[], b: number[]) {
  return Math.abs(a[0] - b[0]) < EPSILON && Math.abs(a[1] - b[1]) < EPSILON;
}

function closeRing(ring: number[][]) {
  if (ring.length === 0) return ring;
  const first = ring[0];
  const last = ring[ring.length - 1];
  return samePoint(first, last) ? ring : [...ring, first];
}

export function toGeoJsonPolygon(points: LatLngPoint[]): GeoJsonPolygon {
  return {
    type: 'Polygon',
    coordinates: [closeRing(points.map((point) => [point.longitude, point.latitude]))],
  };
}

export function fromGeoJsonPolygon(polygon?: GeoJsonPolygon | null): LatLngPoint[] {
  const ring = polygon?.coordinates?.[0] ?? [];
  const openRing = ring.length > 1 && samePoint(ring[0], ring[ring.length - 1]) ? ring.slice(0, -1) : ring;
  return openRing.map(([longitude, latitude]) => ({ latitude, longitude }));
}

export function polygonCentroid(polygon: GeoJsonPolygon): LatLngPoint {
  try {
    const center = turf.centroid(asTurf(polygon)).geometry.coordinates;
    return { longitude: center[0], latitude: center[1] };
  } catch {
    const points = fromGeoJsonPolygon(polygon);
    const total = points.reduce(
      (acc, point) => ({ latitude: acc.latitude + point.latitude, longitude: acc.longitude + point.longitude }),
      { latitude: 0, longitude: 0 },
    );
    return {
      latitude: total.latitude / Math.max(points.length, 1),
      longitude: total.longitude / Math.max(points.length, 1),
    };
  }
}

export function polygonAreaHa(polygon?: GeoJsonPolygon | null) {
  if (!polygon) return 0;
  try {
    return Math.round((turf.area(asTurf(polygon)) / 10000) * 10) / 10;
  } catch {
    return 0;
  }
}

function validateClosedPolygon(points: LatLngPoint[], label: string): GeometryValidation {
  if (points.length < 3) {
    return { valid: false, message: `${label} necesita al menos 3 vertices.` };
  }

  const polygon = toGeoJsonPolygon(points);
  const kinked = turf.kinks(asTurf(polygon));
  if (kinked.features.length > 0) {
    return { valid: false, message: `${label} tiene lineas cruzadas. Deshace el ultimo punto o redibujalo.` };
  }

  if (polygonAreaHa(polygon) <= 0) {
    return { valid: false, message: `${label} no tiene superficie valida.` };
  }

  return { valid: true };
}

export function validatePerimeter(points: LatLngPoint[]): GeometryValidation {
  return validateClosedPolygon(points, 'El perimetro');
}

export function validatePotrero(
  points: LatLngPoint[],
  perimeter: GeoJsonPolygon | null,
  existingPotreros: Potrero[],
  editingPotreroId?: string | null,
): GeometryValidation {
  const base = validateClosedPolygon(points, 'El potrero');
  if (!base.valid) return base;

  if (!perimeter) {
    return { valid: false, message: 'Primero tenes que guardar el perimetro principal de la estancia.' };
  }

  const draft = toGeoJsonPolygon(points);
  const perimeterFeature = asTurf(perimeter);
  const draftFeature = asTurf(draft);

  const verticesInside = points.every((point) => turf.booleanPointInPolygon(turf.point([point.longitude, point.latitude]), perimeterFeature));
  const polygonInside = turf.booleanWithin(draftFeature, perimeterFeature);
  if (!verticesInside || !polygonInside) {
    return { valid: false, message: 'El potrero debe quedar completamente dentro del perimetro de la estancia.' };
  }

  const overlaps = existingPotreros.some((potrero) => {
    if (potrero.id === editingPotreroId) return false;
    const existing = asTurf(potrero.coordinates);
    return turf.booleanOverlap(draftFeature, existing) || turf.booleanContains(draftFeature, existing) || turf.booleanWithin(draftFeature, existing);
  });

  if (overlaps) {
    return { valid: false, message: 'Este potrero se superpone con otro potrero existente.' };
  }

  return { valid: true };
}

export function getInitialRegion(points: LatLngPoint[]) {
  if (points.length === 0) {
    return {
      latitude: -27.4516,
      longitude: -58.9869,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    };
  }

  const lats = points.map((point) => point.latitude);
  const lngs = points.map((point) => point.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * 1.8, 0.01),
    longitudeDelta: Math.max((maxLng - minLng) * 1.8, 0.01),
  };
}
