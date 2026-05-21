import { useEffect, useState } from 'react';
import { apiGet } from '@/api/client';
import { MOCK_ALERTAS, MOCK_ANIMALES, MOCK_POTREROS } from '@/mocks/estancia.mock';

export interface DashboardStats {
  nombreEstancia: string;
  cabezasEnPredio: number;
  alertasActivas: number;
  lotes: number;
  cargando: boolean;
}

function statsDesdeMock(): Omit<DashboardStats, 'cargando'> {
  return {
    nombreEstancia: 'El Rodeo',
    cabezasEnPredio: MOCK_ANIMALES.length,
    alertasActivas: MOCK_ALERTAS.filter((a) => a.severidad === 'critica').length,
    lotes: MOCK_POTREROS.length,
  };
}

export function useDashboardStats(): DashboardStats {
  const [stats, setStats] = useState<DashboardStats>({
    ...statsDesdeMock(),
    cargando: true,
  });

  useEffect(() => {
    let activo = true;

    apiGet<Omit<DashboardStats, 'cargando'>>('/dashboard/stats')
      .then((data) => {
        if (activo) setStats({ ...data, cargando: false });
      })
      .catch(() => {
        if (activo) setStats({ ...statsDesdeMock(), cargando: false });
      });

    return () => {
      activo = false;
    };
  }, []);

  return stats;
}
