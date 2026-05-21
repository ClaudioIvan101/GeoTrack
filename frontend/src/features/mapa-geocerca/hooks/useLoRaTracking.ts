import { useEffect, useState } from 'react';
import { MOCK_PINES_LORA, MOCK_POTREROS } from '@/mocks/estancia.mock';
import { animalEscapoDelPotrero } from '../utils/geoUtils';
import type { PinLoRa, Potrero } from '../types/mapa.types';

export interface PinConEstado extends PinLoRa {
  escapo: boolean;
}

export function useLoRaTracking() {
  const [pines, setPines] = useState<PinConEstado[]>([]);
  const [potreroActivo, setPotreroActivo] = useState<Potrero>(MOCK_POTREROS[0]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      const conEstado = MOCK_PINES_LORA.map((pin) => ({
        ...pin,
        escapo: animalEscapoDelPotrero(
          { lat: pin.lat, lng: pin.lng },
          potreroActivo
        ),
      }));
      setPines(conEstado);
      setCargando(false);
    }, 350);

    return () => clearTimeout(timer);
  }, [potreroActivo]);

  return { pines, potreroActivo, setPotreroActivo, potreros: MOCK_POTREROS, cargando };
}
