export type CategoriaAnimal = 'Vaca' | 'Vaquillona' | 'Ternero' | 'Toro' | 'Novillo';

export interface Animal {
  id: string;
  nombre: string;
  caravana: string;
  categoria: CategoriaAnimal;
  raza: string;
  lote: string;
  pesoKg: number;
  bateria: number;
  sensorLoRaId?: string;
  dispositivoId?: number;
  estado?: string;
}
