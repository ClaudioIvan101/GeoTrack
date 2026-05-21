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
