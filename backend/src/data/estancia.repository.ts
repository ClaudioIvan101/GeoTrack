import type {
  AlertaRural,
  Animal,
  CategoriaAnimal,
  PinLoRa,
  Potrero,
  SeveridadAlerta,
} from '../domain/types.js';
import {
  ESTANCIA_NOMBRE,
  seedAlertas,
  seedAnimales,
  seedPinesLoRa,
  seedPotreros,
} from './estancia.seed.js';

/** Repositorio en memoria — todos los servicios leen/escriben acá */
class EstanciaRepository {
  private animales = [...seedAnimales];
  private potreros = [...seedPotreros];
  private pines = [...seedPinesLoRa];
  private alertas = [...seedAlertas];

  getNombreEstancia() {
    return ESTANCIA_NOMBRE;
  }

  listAnimales(filtros?: { lote?: string; categoria?: CategoriaAnimal }) {
    return this.animales.filter((a) => {
      if (filtros?.lote && a.lote !== filtros.lote) return false;
      if (filtros?.categoria && a.categoria !== filtros.categoria) return false;
      return true;
    });
  }

  getAnimalById(id: string) {
    return this.animales.find((a) => a.id === id) ?? null;
  }

  vincularSensorLoRa(animalId: string, sensorLoRaId: string): Animal | null {
    const idx = this.animales.findIndex((a) => a.id === animalId);
    if (idx === -1) return null;
    this.animales[idx] = { ...this.animales[idx], sensorLoRaId };
    return this.animales[idx];
  }

  listPotreros(): Potrero[] {
    return this.potreros;
  }

  getPotreroById(id: string): Potrero | null {
    return this.potreros.find((p) => p.id === id) ?? null;
  }

  listPinesLoRa(): PinLoRa[] {
    return this.pines;
  }

  listAlertas(filtroSeveridad?: SeveridadAlerta): AlertaRural[] {
    const sorted = [...this.alertas].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    if (!filtroSeveridad) return sorted;
    return sorted.filter((a) => a.severidad === filtroSeveridad);
  }

  countAlertasCriticas() {
    return this.alertas.filter((a) => a.severidad === 'critica').length;
  }
}

export const estanciaRepo = new EstanciaRepository();
