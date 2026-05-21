import { useState, useEffect } from 'react';
import { colors } from '@/constants/colors';

export interface MapAnimal {
  id: string;
  nombre: string;
  coordenadas: {
    latitude: number;
    longitude: number;
  };
  estado: 'ok' | 'alerta' | 'sin_señal';
  color: string;
}

export interface MapPotrero {
  id: string;
  nombre: string;
  vertices: { latitude: number; longitude: number }[];
  color: string;
}

export const useMapData = () => {
  const [animales, setAnimales] = useState<MapAnimal[]>([]);
  const [potreros, setPotreros] = useState<MapPotrero[]>([]);
  const [criticalAlert, setCriticalAlert] = useState<{
    id: string;
    mensaje: string;
    tipo: 'peligro' | 'advertencia';
  } | null>(null);

  useEffect(() => {
    // Mock data based on a central ranch point
    const center = { lat: -34.6037, lng: -58.3816 }; // Placeholder center

    setPotreros([
      {
        id: 'p1',
        nombre: 'Lote Norte',
        color: 'rgba(74, 124, 89, 0.2)',
        vertices: [
          { latitude: center.lat + 0.002, longitude: center.lng - 0.002 },
          { latitude: center.lat + 0.005, longitude: center.lng - 0.002 },
          { latitude: center.lat + 0.005, longitude: center.lng + 0.002 },
          { latitude: center.lat + 0.002, longitude: center.lng + 0.002 },
        ],
      },
    ]);

    setAnimales([
      {
        id: '1',
        nombre: 'RP 1024',
        coordenadas: { latitude: center.lat + 0.003, longitude: center.lng + 0.001 },
        estado: 'ok',
        color: colors.success,
      },
      {
        id: '2',
        nombre: 'RP 1025',
        coordenadas: { latitude: center.lat + 0.004, longitude: center.lng - 0.001 },
        estado: 'alerta',
        color: colors.alert,
      },
      {
        id: '3',
        nombre: 'RP 1026',
        coordenadas: { latitude: center.lat + 0.0045, longitude: center.lng + 0.0005 },
        estado: 'sin_señal',
        color: '#9A8B7E',
      },
    ]);

    setCriticalAlert({
      id: 'a1',
      mensaje: 'Vaca RP 1025 fuera de perímetro detectada hace 5 min',
      tipo: 'peligro',
    });
  }, []);

  return { animales, potreros, criticalAlert };
};
