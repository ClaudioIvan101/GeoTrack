export type AlertaTipo = 'perimetro' | 'bateria' | 'veterinaria' | 'geocerca' | 'sensor';
export type SeveridadAlerta = 'critica' | 'advertencia';

export interface Alerta {
  id: string;
  tipo: AlertaTipo;
  titulo: string;
  animalId?: string;
  descripcion?: string;
  mensaje?: string;
  timestamp: string;
  leida?: boolean;
  severidad?: SeveridadAlerta;
  animalCaravana?: string;
}

export interface AlertaRural {
  id: string;
  tipo: AlertaTipo;
  titulo: string;
  mensaje: string;
  severidad: SeveridadAlerta;
  timestamp: string;
  animalCaravana?: string;
}

