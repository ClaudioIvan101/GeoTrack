import type { Coordenada } from '../domain/types.js';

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

export function animalEscapoDelPotrero(posicion: Coordenada, vertices: Coordenada[]): boolean {
  return !puntoDentroDelPotrero(posicion, vertices);
}
