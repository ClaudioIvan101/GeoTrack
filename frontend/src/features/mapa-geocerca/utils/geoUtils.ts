import type { Coordenada } from '../types/mapa.types';

/** Ray-casting: determina si un punto GPS está dentro del polígono del potrero */
export function puntoDentroDelPotrero(punto: Coordenada, vertices: Coordenada[]): boolean {
  if (vertices.length < 3) return false;

  let dentro = false;
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
    const xi = vertices[i].lng;
    const yi = vertices[i].lat;
    const xj = vertices[j].lng;
    const yj = vertices[j].lat;

    const intersecta =
      yi > punto.lat !== yj > punto.lat &&
      punto.lng < ((xj - xi) * (punto.lat - yi)) / (yj - yi) + xi;

    if (intersecta) dentro = !dentro;
  }
  return dentro;
}

/** Distancia aproximada en metros entre dos coordenadas (Haversine simplificado) */
export function distanciaMetros(a: Coordenada, b: Coordenada): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(h));
}

export function animalEscapoDelPotrero(
  posicionAnimal: Coordenada,
  potrero: { vertices: Coordenada[] }
): boolean {
  return !puntoDentroDelPotrero(posicionAnimal, potrero.vertices);
}
