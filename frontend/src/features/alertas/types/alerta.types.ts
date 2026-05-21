export type AlertaTipo = 'perimetro' | 'bateria' | 'veterinaria';

export interface Alerta {
  id: string;
  tipo: AlertaTipo;
  titulo: string;
  animalId: string;
  descripcion: string;
  timestamp: string;
  leida: boolean;
}

