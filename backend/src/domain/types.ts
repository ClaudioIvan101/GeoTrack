/** Tipos de dominio — única definición en el backend */

export type CategoriaAnimal = 'Vaca' | 'Vaquillona' | 'Ternero' | 'Toro' | 'Novillo';

export interface Animal {
  id: string;
  caravana: string;
  categoria: CategoriaAnimal;
  raza: string;
  lote: string;
  pesoKg: number;
  sensorLoRaId?: string;
}

export type SeveridadAlerta = 'critica' | 'advertencia' | 'info';
export type TipoAlerta = 'geocerca' | 'sensor' | 'sanitaria' | 'clima';

export interface AlertaRural {
  id: string;
  tipo: TipoAlerta;
  titulo: string;
  mensaje: string;
  severidad: SeveridadAlerta;
  animalCaravana?: string;
  timestamp: string;
}

export interface Coordenada {
  lat: number;
  lng: number;
}

export interface Potrero {
  id: string;
  nombre: string;
  vertices: Coordenada[];
}

export interface PinLoRa {
  animalId: string;
  lat: number;
  lng: number;
  bateriaPct: number;
  ultimaLectura: string;
}

export interface PinLoRaConEstado extends PinLoRa {
  escapo: boolean;
}

export interface DashboardStats {
  nombreEstancia: string;
  cabezasEnPredio: number;
  alertasActivas: number;
  lotes: number;
}
