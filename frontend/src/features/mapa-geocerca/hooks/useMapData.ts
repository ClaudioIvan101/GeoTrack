import { useEffect, useState } from 'react';

import { apiGet } from '@/api/client';
import { colors } from '@/constants/colors';

type BackendTrackingAnimal = {
  id: number | string;
  nombre: string;
  caravana?: string;
  estado: 'ok' | 'alerta' | 'sin_senal' | 'bateria';
  bateria?: number | null;
  potrero?: string | null;
  ultimaLectura?: string | null;
  coordenadas: {
    latitude: number;
    longitude: number;
  };
};

type BackendTrackingPotrero = {
  id: number | string;
  nombre: string;
  vertices: Array<{ lat: number; lng: number }>;
};

type BackendTrackingResponse = {
  animales: BackendTrackingAnimal[];
  potreros: BackendTrackingPotrero[];
  criticalAlert: {
    id: number | string;
    mensaje: string;
    tipo: 'peligro' | 'advertencia';
  } | null;
};

export interface MapAnimal extends BackendTrackingAnimal {
  id: string;
  color: string;
}

export interface MapPotrero {
  id: string;
  nombre: string;
  vertices: { latitude: number; longitude: number }[];
  color: string;
  state?: 'ok' | 'descanso' | 'alerta' | 'sobrecargado';
}

const colorForAnimal = (estado: BackendTrackingAnimal['estado']) => {
  if (estado === 'alerta') return colors.alert;
  if (estado === 'bateria') return colors.warning;
  if (estado === 'sin_senal') return '#9A8B7E';
  return colors.success;
};

export const useMapData = () => {
  const [animales, setAnimales] = useState<MapAnimal[]>([]);
  const [potreros, setPotreros] = useState<MapPotrero[]>([]);
  const [criticalAlert, setCriticalAlert] = useState<BackendTrackingResponse['criticalAlert']>(null);

  useEffect(() => {
    let active = true;
    let requestInFlight = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const loadTracking = async () => {
      if (requestInFlight) return;
      requestInFlight = true;

      try {
        const data = await apiGet<BackendTrackingResponse>('/tracking');
        if (!active) return;

        setAnimales(
          data.animales.map((animal) => ({
            ...animal,
            id: String(animal.id),
            color: colorForAnimal(animal.estado),
          })),
        );

        setPotreros(
          data.potreros.map((potrero) => {
            const animalsIn = data.animales.filter((a) => a.potrero === potrero.nombre);
            
            let color = 'rgba(169, 190, 119, 0.16)'; // Ocupado normal (verde oliva)
            let state: MapPotrero['state'] = 'ok';
            
            if (animalsIn.length === 0) {
              color = 'rgba(203, 213, 225, 0.14)'; // En descanso (azul/gris suave)
              state = 'descanso';
            } else if (animalsIn.some((a) => a.estado === 'alerta')) {
              color = 'rgba(211, 47, 47, 0.18)'; // Con alerta (rojo)
              state = 'alerta';
            } else if (animalsIn.some((a) => a.estado === 'bateria') || animalsIn.length >= 4) {
              color = 'rgba(245, 158, 11, 0.18)'; // Sobrecargado / advertencia (ámbar)
              state = 'sobrecargado';
            }

            return {
              id: String(potrero.id),
              nombre: potrero.nombre,
              color,
              state,
              vertices: potrero.vertices.map((vertex) => ({
                latitude: vertex.lat,
                longitude: vertex.lng,
              })),
            };
          }),
        );

        setCriticalAlert(data.criticalAlert);
      } catch {
        // Silencioso a proposito: en celular no queremos trabar la UI por logs de red.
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
  }, []);

  return { animales, potreros, criticalAlert };
};
