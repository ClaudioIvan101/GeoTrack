import { useEffect, useState } from 'react';
import { apiGet } from '@/api/client';
import { MOCK_PINES_LORA, MOCK_POTREROS } from '@/mocks/estancia.mock';
import { animalEscapoDelPotrero } from '../utils/geoUtils';
import type { PinLoRa, Potrero } from '../types/mapa.types';

export interface PinConEstado extends PinLoRa {
  escapo: boolean;
}

interface TrackingResponse {
  potrero: Potrero | null;
  potreros?: Potrero[];
  pines: PinConEstado[];
}

export function useLoRaTracking() {
  const [pines, setPines] = useState<PinConEstado[]>([]);
  const [potreros, setPotreros] = useState<Potrero[]>(MOCK_POTREROS);
  const [potreroActivo, setPotreroActivo] = useState<Potrero>(MOCK_POTREROS[0]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    setCargando(true);

    const path = `/mapa/tracking?potreroId=${encodeURIComponent(potreroActivo.id)}`;

    apiGet<TrackingResponse>(path)
      .then((data) => {
        if (!activo) return;
        if (data.potrero) setPotreroActivo(data.potrero);
        if (data.potreros?.length) setPotreros(data.potreros);
        setPines(data.pines);
        setCargando(false);
      })
      .catch(() => {
        if (!activo) return;
        const conEstado = MOCK_PINES_LORA.map((pin) => ({
          ...pin,
          escapo: animalEscapoDelPotrero({ lat: pin.lat, lng: pin.lng }, potreroActivo),
        }));
        setPines(conEstado);
        setPotreros(MOCK_POTREROS);
        setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [potreroActivo.id]);

  return { pines, potreroActivo, setPotreroActivo, potreros, cargando };
}
