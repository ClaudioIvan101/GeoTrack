import { estanciaRepo } from '../../data/estancia.repository.js';
import type { DashboardStats } from '../../domain/types.js';

export function getDashboardStats(): DashboardStats {
  const animales = estanciaRepo.listAnimales();
  return {
    nombreEstancia: estanciaRepo.getNombreEstancia(),
    cabezasEnPredio: animales.length,
    alertasActivas: estanciaRepo.countAlertasCriticas(),
    lotes: estanciaRepo.listPotreros().length,
  };
}
