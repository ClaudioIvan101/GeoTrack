import { useMemo, useState } from 'react';
import { MOCK_ALERTAS } from '@/mocks/estancia.mock';
import type { SeveridadAlerta } from '../types/alerta.types';

export function useAlertsHistory() {
  const [filtroSeveridad, setFiltroSeveridad] = useState<SeveridadAlerta | null>(null);

  const alertas = useMemo(() => {
    const ordenadas = [...MOCK_ALERTAS].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    if (!filtroSeveridad) return ordenadas;
    return ordenadas.filter((a) => a.severidad === filtroSeveridad);
  }, [filtroSeveridad]);

  return { alertas, filtroSeveridad, setFiltroSeveridad };
}
