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
