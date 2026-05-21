import { estanciaRepo } from '../../data/estancia.repository.js';
import { animalEscapoDelPotrero } from '../../lib/geo.js';
import type { PinLoRaConEstado } from '../../domain/types.js';

export function listPotreros() {
  return estanciaRepo.listPotreros();
}

export function getTracking(potreroId?: string) {
  const potreros = estanciaRepo.listPotreros();
  const potrero = potreroId
    ? estanciaRepo.getPotreroById(potreroId)
    : potreros[0];

  if (!potrero) {
    return { potrero: null, pines: [] as PinLoRaConEstado[] };
  }

  const pines: PinLoRaConEstado[] = estanciaRepo.listPinesLoRa().map((pin) => ({
    ...pin,
    escapo: animalEscapoDelPotrero({ lat: pin.lat, lng: pin.lng }, potrero.vertices),
  }));

  return { potrero, potreros, pines };
}
