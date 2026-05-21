import { useEffect, useMemo, useState } from 'react';
import { apiGet } from '@/api/client';
import { MOCK_ANIMALES } from '@/mocks/estancia.mock';
import type { Animal } from '../types/animal.types';

interface AnimalesResponse {
  animales: Animal[];
}

export function useCattleList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [animales, setAnimales] = useState<Animal[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    setCargando(true);

    apiGet<AnimalesResponse>('/rodeo/animales')
      .then((data) => {
        if (!activo) return;
        setAnimales(data.animales);
        setCargando(false);
      })
      .catch(() => {
        if (!activo) return;
        setAnimales(MOCK_ANIMALES);
        setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const animalesFiltrados = useMemo(() => {
    return animales.filter((animal) => {
      const term = searchTerm.toLowerCase();
      return (
        animal.nombre.toLowerCase().includes(term) ||
        animal.caravana.toLowerCase().includes(term)
      );
    });
  }, [animales, searchTerm]);

  return {
    animales: animalesFiltrados,
    cargando,
    searchTerm,
    setSearchTerm,
  };
}
