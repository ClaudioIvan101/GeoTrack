import { useCallback, useEffect, useMemo, useState } from 'react';

import type { MapAnimal, MapPotrero } from '@/features/mapa-geocerca/hooks/useMapData';
import {
  buildCowSimulationStats,
  createInitialSimulationAnimals,
  DEFAULT_COW_SIMULATION_CONFIG,
  requestCowEscape,
  tickCowSimulation,
} from './cowSimulationEngine';
import type { CowEscapeAlert, SimulatedCow } from './types';

type UseCowSimulationParams = {
  animals: MapAnimal[];
  potreros: MapPotrero[];
  enabled: boolean;
};

export function useCowSimulation({ animals, potreros, enabled }: UseCowSimulationParams) {
  const [simulatedAnimals, setSimulatedAnimals] = useState<SimulatedCow[]>([]);
  const [activeEscapeAlert, setActiveEscapeAlert] = useState<CowEscapeAlert | null>(null);

  const resetSimulation = useCallback(() => {
    setSimulatedAnimals(createInitialSimulationAnimals(animals, new Date()));
    setActiveEscapeAlert(null);
  }, [animals]);

  useEffect(() => {
    if (!enabled) {
      setSimulatedAnimals([]);
      setActiveEscapeAlert(null);
      return;
    }

    setSimulatedAnimals(createInitialSimulationAnimals(animals, new Date()));
  }, [animals, enabled]);

  useEffect(() => {
    if (!enabled || !simulatedAnimals.length || !potreros.length) return undefined;

    const intervalId = setInterval(() => {
      setSimulatedAnimals((previous) =>
        tickCowSimulation({
          animals,
          potreros,
          previous,
          now: new Date(),
          config: DEFAULT_COW_SIMULATION_CONFIG,
        }),
      );
    }, DEFAULT_COW_SIMULATION_CONFIG.tickMs);

    return () => clearInterval(intervalId);
  }, [animals, enabled, potreros, simulatedAnimals.length]);

  const forceEscape = useCallback(() => {
    setSimulatedAnimals((previous) => {
      const result = requestCowEscape(previous, potreros, new Date());
      setActiveEscapeAlert(result.alert);
      return result.cows;
    });
  }, [potreros]);

  const stats = useMemo(() => buildCowSimulationStats(simulatedAnimals), [simulatedAnimals]);

  return {
    simulatedAnimals,
    stats,
    activeEscapeAlert,
    forceEscape,
    resetSimulation,
  };
}
