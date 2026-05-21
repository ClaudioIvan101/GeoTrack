import type { Animal } from '@/features/rodeo/types/animal.types';
import type { AlertaRural } from '@/features/alertas/types/alerta.types';
import type { PinLoRa, Potrero } from '@/features/mapa-geocerca/types/mapa.types';

export const MOCK_POTREROS: Potrero[] = [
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

export const MOCK_ANIMALES: Animal[] = [
  {
    id: '1',
    nombre: 'Toro 07',
    caravana: 'SF-009',
    categoria: 'Toro',
    raza: 'Angus',
    lote: 'El Rodeo Norte',
    pesoKg: 420,
    bateria: 15,
    sensorLoRaId: 'LORA-001',
  },
  {
    id: '2',
    nombre: 'Vaca Lucero',
    caravana: 'SF-022',
    categoria: 'Vaca',
    raza: 'Hereford',
    lote: 'El Rodeo Norte',
    pesoKg: 510,
    bateria: 55,
    sensorLoRaId: 'LORA-002',
  },
  {
    id: '3',
    nombre: 'Novillo 142',
    caravana: 'SF-114',
    categoria: 'Novillo',
    raza: 'Angus',
    lote: 'Potrero Sur',
    pesoKg: 180,
    bateria: 92,
  },
  {
    id: '4',
    nombre: 'Vaca Mora',
    caravana: 'SF-081',
    categoria: 'Vaca',
    raza: 'Brangus',
    lote: 'Potrero Sur',
    pesoKg: 480,
    bateria: 48,
    sensorLoRaId: 'LORA-004',
  },
  {
    id: '5',
    nombre: 'Ternero 301',
    caravana: 'SF-301',
    categoria: 'Ternero',
    raza: 'Hereford',
    lote: 'El Rodeo Norte',
    pesoKg: 150,
    bateria: 78,
  },
  {
    id: '6',
    nombre: 'Vaquillona 210',
    caravana: 'SF-210',
    categoria: 'Vaquillona',
    raza: 'Angus',
    lote: 'Potrero Sur',
    pesoKg: 320,
    bateria: 65,
    sensorLoRaId: 'LORA-006',
  },
];

export const MOCK_PINES_LORA: PinLoRa[] = [
  { animalId: '1', lat: -34.611, lng: -58.381, bateriaPct: 87, ultimaLectura: '2026-05-21T08:12:00Z' },
  { animalId: '2', lat: -34.613, lng: -58.384, bateriaPct: 62, ultimaLectura: '2026-05-21T08:10:00Z' },
];

export const MOCK_ALERTAS: AlertaRural[] = [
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
