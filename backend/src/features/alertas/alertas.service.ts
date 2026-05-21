import { estanciaRepo } from '../../data/estancia.repository.js';
import type { SeveridadAlerta } from '../../domain/types.js';

export function listAlertas(severidad?: string) {
  const filtro = isSeveridad(severidad) ? severidad : undefined;
  return estanciaRepo.listAlertas(filtro);
}

function isSeveridad(value?: string): value is SeveridadAlerta {
  return value === 'critica' || value === 'advertencia' || value === 'info';
}
