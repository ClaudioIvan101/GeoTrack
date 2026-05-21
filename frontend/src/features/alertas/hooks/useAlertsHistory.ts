import { useEffect, useState } from 'react';
import { apiGet } from '@/api/client';
import { MOCK_ALERTAS } from '@/mocks/estancia.mock';
import type { AlertaRural, SeveridadAlerta } from '../types/alerta.types';

export function useAlertsHistory() {
  const [filtroSeveridad, setFiltroSeveridad] = useState<SeveridadAlerta | null>(null);
  const [alertas, setAlertas] = useState<AlertaRural[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    setCargando(true);

    const path = filtroSeveridad
      ? `/alertas?severidad=${encodeURIComponent(filtroSeveridad)}`
      : '/alertas';

    apiGet<AlertaRural[]>(path)
      .then((data) => {
        if (activo) {
          setAlertas(data);
          setCargando(false);
        }
      })
      .catch(() => {
        if (!activo) return;
        const ordenadas = [...MOCK_ALERTAS].sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        setAlertas(
          filtroSeveridad
            ? ordenadas.filter((a) => a.severidad === filtroSeveridad)
            : ordenadas
        );
        setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [filtroSeveridad]);

  return { alertas, cargando, filtroSeveridad, setFiltroSeveridad };
}
