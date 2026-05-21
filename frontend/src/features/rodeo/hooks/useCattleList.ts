import { useEffect, useMemo, useState } from 'react';
import { apiGet } from '@/api/client';
import { MOCK_ANIMALES } from '@/mocks/estancia.mock';
import type { Animal, CategoriaAnimal } from '../types/animal.types';

interface AnimalesResponse {
  animales: Animal[];
  lotes: string[];
}

export function useCattleList() {
  const [filtroLote, setFiltroLote] = useState<string | null>(null);
  const [filtroCategoria, setFiltroCategoria] = useState<CategoriaAnimal | null>(null);
  const [animales, setAnimales] = useState<Animal[]>([]);
  const [lotes, setLotes] = useState<string[]>([]);
  const [cargando, setCargando] = useState(true);
  const [animalSeleccionado, setAnimalSeleccionado] = useState<Animal | null>(null);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (filtroLote) params.set('lote', filtroLote);
    if (filtroCategoria) params.set('categoria', filtroCategoria);
    const qs = params.toString();
    return qs ? `?${qs}` : '';
  }, [filtroLote, filtroCategoria]);

  useEffect(() => {
    let activo = true;
    setCargando(true);

    apiGet<AnimalesResponse>(`/rodeo/animales${query}`)
      .then((data) => {
        if (!activo) return;
        setAnimales(data.animales);
        setLotes(data.lotes);
        setCargando(false);
      })
      .catch(() => {
        if (!activo) return;
        const filtrados = MOCK_ANIMALES.filter((a) => {
          if (filtroLote && a.lote !== filtroLote) return false;
          if (filtroCategoria && a.categoria !== filtroCategoria) return false;
          return true;
        });
        setAnimales(filtrados);
        setLotes([...new Set(MOCK_ANIMALES.map((a) => a.lote))]);
        setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [query, filtroLote, filtroCategoria]);

  return {
    animales,
    lotes,
    cargando,
    filtroLote,
    setFiltroLote,
    filtroCategoria,
    setFiltroCategoria,
    animalSeleccionado,
    setAnimalSeleccionado,
  };
}
