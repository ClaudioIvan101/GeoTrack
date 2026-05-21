import { useEffect, useState } from 'react';
import { MOCK_ALERTAS, MOCK_ANIMALES, MOCK_POTREROS } from '@/mocks/estancia.mock';

export interface DashboardStats {
  nombreEstancia: string;
  cabezasEnPredio: number;
  alertasActivas: number;
  lotes: number;
  cargando: boolean;
}

export function useDashboardStats(): DashboardStats {
  const [stats, setStats] = useState<DashboardStats>({
    nombreEstancia: 'El Rodeo',
    cabezasEnPredio: 0,
    alertasActivas: 0,
    lotes: 0,
    cargando: true,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setStats({
        nombreEstancia: 'El Rodeo',
        cabezasEnPredio: MOCK_ANIMALES.length,
        alertasActivas: MOCK_ALERTAS.filter((a) => a.severidad === 'critica').length,
        lotes: MOCK_POTREROS.length,
        cargando: false,
      });
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  return stats;
}
