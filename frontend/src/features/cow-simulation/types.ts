import type { MapAnimal, MapPotrero } from '@/features/mapa-geocerca/hooks/useMapData';

export type CowSimulationMode = 'grazing' | 'resting' | 'walking' | 'escaping' | 'outside';

export type CowSimulationPoint = {
  latitude: number;
  longitude: number;
};

export type SimulatedCow = MapAnimal & {
  simulationMode: CowSimulationMode;
  speedMps: number;
  headingDeg: number;
  trail: CowSimulationPoint[];
  lastSimulationUpdate: string;
  escapeTarget?: CowSimulationPoint;
};

export type CowSimulationStats = {
  total: number;
  grazing: number;
  resting: number;
  walking: number;
  escaping: number;
  outside: number;
};

export type CowEscapeAlert = {
  id: string;
  animalId: string;
  animalName: string;
  potreroName: string;
  message: string;
  createdAt: string;
};

export type CowSimulationConfig = {
  tickMs: number;
  maxTrailPoints: number;
};

export type CowSimulationInput = {
  animals: MapAnimal[];
  potreros: MapPotrero[];
  previous: SimulatedCow[];
  now: Date;
  config: CowSimulationConfig;
};
