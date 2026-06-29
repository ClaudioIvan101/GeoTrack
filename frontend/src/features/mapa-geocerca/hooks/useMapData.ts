import { useEffect, useState } from 'react';

import { colors } from '@/constants/colors';
import { loadGanadoData, type GanadoContext } from '@/features/ganado/ganado.service';
import { useAppState } from '@/state/AppContext';

type MapAnimalState = 'ok' | 'alerta' | 'sin_senal' | 'bateria';

export interface MapAnimal {
  id: string;
  nombre: string;
  caravana?: string;
  estado: MapAnimalState;
  bateria?: number | null;
  potrero?: string | null;
  ultimaLectura?: string | null;
  coordenadas: {
    latitude: number;
    longitude: number;
  };
  color: string;
}

export interface MapPotrero {
  id: string;
  nombre: string;
  vertices: { latitude: number; longitude: number }[];
  color: string;
  state?: 'ok' | 'descanso' | 'alerta' | 'sobrecargado';
}

type MapCriticalAlert = {
  id: number | string;
  mensaje: string;
  tipo: 'peligro' | 'advertencia';
} | null;

const colorForAnimal = (estado: MapAnimalState) => {
  if (estado === 'alerta') return colors.alert;
  if (estado === 'sin_senal') return '#9A8B7E';
  return colors.success;
};

export const useMapData = () => {
  const { session } = useAppState();
  const [animales, setAnimales] = useState<MapAnimal[]>([]);
  const [potreros, setPotreros] = useState<MapPotrero[]>([]);
  const [criticalAlert, setCriticalAlert] = useState<MapCriticalAlert>(null);
  const [context, setContext] = useState<GanadoContext | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    let requestInFlight = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const loadTracking = async () => {
      if (requestInFlight) return;
      requestInFlight = true;

      try {
        const data = await loadGanadoData(session);
        if (!active) return;

        setContext(data.context);
        setAnimales(data.mapAnimals.map((animal) => ({ ...animal, color: colorForAnimal(animal.estado) })));
        setPotreros(data.potreros);
        setCriticalAlert(
          data.alerts[0]
            ? { id: data.alerts[0].id, mensaje: data.alerts[0].message, tipo: 'peligro' }
            : null,
        );
      } catch (err: any) {
        console.error('Error al cargar datos del mapa:', err?.message || err);
        if (!active) return;
        setAnimales([]);
        setPotreros([]);
        setCriticalAlert(null);
      } finally {
        requestInFlight = false;
        if (active) {
          timeoutId = setTimeout(loadTracking, 10000);
        }
      }
    };

    void loadTracking();

    return () => {
      active = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [reloadKey, session]);

  return {
    animales,
    potreros,
    criticalAlert,
    context,
    reload: () => setReloadKey((key) => key + 1),
  };
};
