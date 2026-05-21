import { estanciaRepo } from '../../data/estancia.repository.js';
import type { Animal, CategoriaAnimal } from '../../domain/types.js';

export function listAnimales(query: { lote?: string; categoria?: string } = {}) {
  const categoria = query.categoria as CategoriaAnimal | undefined;
  return estanciaRepo.listAnimales({
    lote: query.lote,
    categoria: categoria && isCategoria(categoria) ? categoria : undefined,
  });
}

export function listAnimalesResponse(query: { lote?: string; categoria?: string }) {
  const animales = listAnimales(query);
  const lotes = listLotes(listAnimales());
  return { animales, lotes };
}

export function getAnimal(id: string) {
  return estanciaRepo.getAnimalById(id);
}

export function vincularSensor(animalId: string, sensorLoRaId: string) {
  return estanciaRepo.vincularSensorLoRa(animalId, sensorLoRaId);
}

function isCategoria(value: string): value is CategoriaAnimal {
  return ['Vaca', 'Vaquillona', 'Ternero', 'Toro', 'Novillo'].includes(value);
}

export function listLotes(animales: Animal[]) {
  return [...new Set(animales.map((a) => a.lote))];
}
