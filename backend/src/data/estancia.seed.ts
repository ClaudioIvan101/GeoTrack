import type { AlertaRural, Animal, PinLoRa, Potrero } from '../domain/types.js';

/** Datos iniciales de la estancia — única fuente de verdad hasta conectar DB */
export const ESTANCIA_NOMBRE = 'El Rodeo';

export const seedPotreros: Potrero[] = [
  {
    id: 'pot-1',
    nombre: 'El Rodeo Norte',
    vertices: [
      { lat: -34.61, lng: -58.38 },
      { lat: -34.612, lng: -58.375 },
      { lat: -34.615, lng: -58.382 },
      { lat: -34.613, lng: -58.39 },
    ],
  },
];

export const seedAnimales: Animal[] = [
  {
    id: '1',
    caravana: 'AR-24001',
    categoria: 'Vaquillona',
    raza: 'Angus',
    lote: 'El Rodeo Norte',
    pesoKg: 420,
    sensorLoRaId: 'LORA-001',
  },
  {
    id: '2',
    caravana: 'AR-24002',
    categoria: 'Vaca',
    raza: 'Hereford',
    lote: 'El Rodeo Norte',
    pesoKg: 510,
    sensorLoRaId: 'LORA-002',
  },
  {
    id: '3',
    caravana: 'AR-24003',
    categoria: 'Ternero',
    raza: 'Angus',
    lote: 'Potrero Sur',
    pesoKg: 180,
  },
];

export const seedPinesLoRa: PinLoRa[] = [
  {
    animalId: '1',
    lat: -34.611,
    lng: -58.381,
    bateriaPct: 87,
    ultimaLectura: '2026-05-21T08:12:00Z',
  },
  {
    animalId: '2',
    lat: -34.613,
    lng: -58.384,
    bateriaPct: 62,
    ultimaLectura: '2026-05-21T08:10:00Z',
  },
];

export const seedAlertas: AlertaRural[] = [
  {
    id: 'a1',
    tipo: 'geocerca',
    titulo: 'Salida de potrero',
    mensaje: 'Caravana AR-24001 fuera de El Rodeo Norte',
    severidad: 'critica',
    animalCaravana: 'AR-24001',
    timestamp: '2026-05-21T06:45:00Z',
  },
  {
    id: 'a2',
    tipo: 'sensor',
    titulo: 'Batería baja LoRa',
    mensaje: 'Sensor LORA-002 al 62%',
    severidad: 'advertencia',
    animalCaravana: 'AR-24002',
    timestamp: '2026-05-20T22:30:00Z',
  },
];
