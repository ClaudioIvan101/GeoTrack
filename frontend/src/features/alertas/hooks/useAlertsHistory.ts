import { useEffect, useState } from 'react';
import { apiGet } from '@/api/client';
import { MOCK_ALERTAS } from '@/mocks/estancia.mock';
import type { AlertaRural, SeveridadAlerta, AlertaTipo } from '../types/alerta.types';

function mapBackendType(tipo: string): AlertaTipo {
  if (tipo === 'salida_geocerca') return 'perimetro';
  if (tipo === 'bateria_baja') return 'bateria';
  if (tipo === 'sin_senal') return 'offline' as AlertaTipo;
  return 'veterinaria';
}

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

    apiGet<{ alertas: any[] }>(path)
      .then((data) => {
        if (activo && data.alertas) {
          const mappedAlertas = data.alertas.map(a => ({
            ...a,
            tipo: mapBackendType(a.tipo)
          }));
          setAlertas(mappedAlertas);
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
