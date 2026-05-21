import { useMemo, useState } from 'react';
import { MOCK_ANIMALES } from '@/mocks/estancia.mock';
import type { Animal, CategoriaAnimal } from '../types/animal.types';

export function useCattleList() {
  const [filtroLote, setFiltroLote] = useState<string | null>(null);
  const [filtroCategoria, setFiltroCategoria] = useState<CategoriaAnimal | null>(null);

  const lotes = useMemo(
    () => [...new Set(MOCK_ANIMALES.map((a) => a.lote))],
    []
  );

  const animales = useMemo(() => {
    return MOCK_ANIMALES.filter((a) => {
      if (filtroLote && a.lote !== filtroLote) return false;
      if (filtroCategoria && a.categoria !== filtroCategoria) return false;
      return true;
    });
  }, [filtroLote, filtroCategoria]);

  const [animalSeleccionado, setAnimalSeleccionado] = useState<Animal | null>(null);

  return {
    animales,
    lotes,
    filtroLote,
    setFiltroLote,
    filtroCategoria,
    setFiltroCategoria,
    animalSeleccionado,
    setAnimalSeleccionado,
  };
}
