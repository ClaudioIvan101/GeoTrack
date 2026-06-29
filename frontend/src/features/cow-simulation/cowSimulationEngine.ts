import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import bearing from '@turf/bearing';
import destination from '@turf/destination';
import distance from '@turf/distance';
import { point, polygon } from '@turf/helpers';

import { colors } from '@/constants/colors';
import type { MapAnimal, MapPotrero } from '@/features/mapa-geocerca/hooks/useMapData';
import type {
  CowEscapeAlert,
  CowSimulationConfig,
  CowSimulationInput,
  CowSimulationMode,
  CowSimulationPoint,
  CowSimulationStats,
  SimulatedCow,
} from './types';

export const DEFAULT_COW_SIMULATION_CONFIG: CowSimulationConfig = {
  tickMs: 2500,
  maxTrailPoints: 12,
};

const MODE_COLORS: Record<CowSimulationMode, string> = {
  grazing: colors.success,
  resting: '#6B7280',
  walking: colors.primary,
  escaping: colors.warning,
  outside: colors.alert,
};

const toPoint = (coordinate: CowSimulationPoint) => point([coordinate.longitude, coordinate.latitude]);

const toPolygon = (potrero: MapPotrero) => {
  const ring = potrero.vertices.map((vertex) => [vertex.longitude, vertex.latitude]);
  const first = ring[0];
  const last = ring[ring.length - 1];
  const closedRing =
    first && last && (first[0] !== last[0] || first[1] !== last[1]) ? [...ring, first] : ring;

  return polygon([closedRing]);
};

export function isInsidePotrero(pointToCheck: CowSimulationPoint, potrero?: MapPotrero | null) {
  if (!potrero || potrero.vertices.length < 3) return false;
  return booleanPointInPolygon(toPoint(pointToCheck), toPolygon(potrero));
}

function findPotreroForAnimal(animal: Pick<MapAnimal, 'potrero' | 'coordenadas'>, potreros: MapPotrero[]) {
  const byName = potreros.find((potrero) => potrero.nombre === animal.potrero);
  if (byName) return byName;
  return potreros.find((potrero) => isInsidePotrero(animal.coordenadas, potrero)) ?? potreros[0] ?? null;
}

function seededHeading(id: string) {
  const seed = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return (seed * 47) % 360;
}

function modeForIndex(index: number): CowSimulationMode {
  if (index % 5 === 0) return 'resting';
  if (index % 3 === 0) return 'walking';
  return 'grazing';
}

function speedForMode(mode: CowSimulationMode) {
  if (mode === 'resting') return 0;
  if (mode === 'walking') return 0.72;
  if (mode === 'escaping') return 1.05;
  if (mode === 'outside') return 0.34;
  return 0.28;
}

function jitterForCow(cow: SimulatedCow, nowMs: number) {
  const seed = cow.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return Math.sin(nowMs / 1000 + seed) * 14;
}

function movePoint(origin: CowSimulationPoint, meters: number, headingDeg: number) {
  const moved = destination(toPoint(origin), meters / 1000, headingDeg, { units: 'kilometers' });
  const [longitude, latitude] = moved.geometry.coordinates;
  return { latitude, longitude };
}

function nearestVertex(pointToCheck: CowSimulationPoint, potrero: MapPotrero) {
  return potrero.vertices.reduce((nearest, vertex) => {
    const candidateDistance = distance(toPoint(pointToCheck), toPoint(vertex), { units: 'kilometers' });
    if (!nearest || candidateDistance < nearest.distanceKm) {
      return { point: vertex, distanceKm: candidateDistance };
    }
    return nearest;
  }, null as { point: CowSimulationPoint; distanceKm: number } | null)?.point;
}

function targetOutsidePotrero(cow: SimulatedCow, potrero: MapPotrero) {
  const edgePoint = nearestVertex(cow.coordenadas, potrero) ?? potrero.vertices[0];
  const headingToEdge = bearing(toPoint(cow.coordenadas), toPoint(edgePoint));
  return movePoint(edgePoint, 55, headingToEdge);
}

function nextNormalMode(cow: SimulatedCow, nowMs: number): CowSimulationMode {
  if (cow.simulationMode === 'resting' && Math.sin(nowMs / 3500 + cow.headingDeg) > 0.58) {
    return 'grazing';
  }
  if (cow.simulationMode === 'grazing' && Math.cos(nowMs / 4800 + cow.headingDeg) > 0.72) {
    return 'walking';
  }
  if (cow.simulationMode === 'walking' && Math.sin(nowMs / 4100 + cow.headingDeg) < -0.6) {
    return 'resting';
  }
  return cow.simulationMode;
}

function withTrail(cow: SimulatedCow, coordinate: CowSimulationPoint, maxTrailPoints: number) {
  return [coordinate, ...cow.trail].slice(0, maxTrailPoints);
}

function simulateCow(cow: SimulatedCow, potreros: MapPotrero[], now: Date, config: CowSimulationConfig): SimulatedCow {
  const potrero = findPotreroForAnimal(cow, potreros);
  if (!potrero) return cow;

  const nowMs = now.getTime();
  let mode = cow.simulationMode;
  let headingDeg = cow.headingDeg;
  let escapeTarget = cow.escapeTarget;

  if (mode === 'escaping') {
    escapeTarget = escapeTarget ?? targetOutsidePotrero(cow, potrero);
    headingDeg = bearing(toPoint(cow.coordenadas), toPoint(escapeTarget));
  } else if (mode === 'outside') {
    headingDeg = cow.headingDeg + jitterForCow(cow, nowMs) * 0.3;
  } else {
    mode = nextNormalMode(cow, nowMs);
    headingDeg = cow.headingDeg + jitterForCow(cow, nowMs);
  }

  const speedMps = speedForMode(mode);
  const distanceMeters = speedMps * (config.tickMs / 1000);
  const nextCoordinate = movePoint(cow.coordenadas, distanceMeters, headingDeg);
  const inside = isInsidePotrero(nextCoordinate, potrero);

  if (!inside && mode !== 'escaping' && mode !== 'outside') {
    const bouncedHeading = (headingDeg + 168) % 360;
    const bouncedCoordinate = movePoint(cow.coordenadas, Math.max(distanceMeters * 0.7, 0.6), bouncedHeading);
    return {
      ...cow,
      color: MODE_COLORS[mode],
      coordenadas: isInsidePotrero(bouncedCoordinate, potrero) ? bouncedCoordinate : cow.coordenadas,
      headingDeg: bouncedHeading,
      simulationMode: mode,
      speedMps,
      trail: withTrail(cow, cow.coordenadas, config.maxTrailPoints),
      lastSimulationUpdate: now.toISOString(),
    };
  }

  if (!inside && mode === 'escaping') {
    mode = 'outside';
    escapeTarget = undefined;
  }

  return {
    ...cow,
    color: MODE_COLORS[mode],
    estado: mode === 'outside' || mode === 'escaping' ? 'alerta' : cow.estado === 'alerta' ? 'ok' : cow.estado,
    coordenadas: nextCoordinate,
    headingDeg,
    simulationMode: mode,
    speedMps,
    escapeTarget,
    trail: withTrail(cow, nextCoordinate, config.maxTrailPoints),
    lastSimulationUpdate: now.toISOString(),
  };
}

export function createInitialSimulationAnimals(
  animals: MapAnimal[],
  now: Date,
  config: CowSimulationConfig = DEFAULT_COW_SIMULATION_CONFIG,
): SimulatedCow[] {
  return animals.map((animal, index) => {
    const simulationMode = modeForIndex(index);
    return {
      ...animal,
      color: MODE_COLORS[simulationMode],
      estado: animal.estado === 'alerta' ? 'ok' : animal.estado,
      simulationMode,
      speedMps: speedForMode(simulationMode),
      headingDeg: seededHeading(animal.id),
      trail: [animal.coordenadas].slice(0, config.maxTrailPoints),
      lastSimulationUpdate: now.toISOString(),
    };
  });
}

export function tickCowSimulation(input: CowSimulationInput) {
  if (!input.potreros.length) return input.previous;
  return input.previous.map((cow) => simulateCow(cow, input.potreros, input.now, input.config));
}

export function requestCowEscape(
  cows: SimulatedCow[],
  potreros: MapPotrero[],
  now: Date,
): { cows: SimulatedCow[]; alert: CowEscapeAlert | null } {
  const candidate = cows.find((cow) => {
    const potrero = findPotreroForAnimal(cow, potreros);
    return potrero && cow.simulationMode !== 'outside' && isInsidePotrero(cow.coordenadas, potrero);
  });

  if (!candidate) return { cows, alert: null };

  const potrero = findPotreroForAnimal(candidate, potreros);
  if (!potrero) return { cows, alert: null };

  const nextCows = cows.map((cow) => {
    if (cow.id !== candidate.id) return cow;
    const target = targetOutsidePotrero(cow, potrero);
    return {
      ...cow,
      color: MODE_COLORS.escaping,
      estado: 'alerta' as const,
      escapeTarget: target,
      headingDeg: bearing(toPoint(cow.coordenadas), toPoint(target)),
      simulationMode: 'escaping' as const,
      speedMps: speedForMode('escaping'),
      lastSimulationUpdate: now.toISOString(),
    };
  });

  return {
    cows: nextCows,
    alert: {
      id: `sim-escape-${candidate.id}-${now.getTime()}`,
      animalId: candidate.id,
      animalName: candidate.nombre,
      potreroName: potrero.nombre,
      message: `${candidate.nombre} saliendo de ${potrero.nombre}`,
      createdAt: now.toISOString(),
    },
  };
}

export function buildCowSimulationStats(cows: SimulatedCow[]): CowSimulationStats {
  return cows.reduce(
    (stats, cow) => {
      stats.total += 1;
      stats[cow.simulationMode] += 1;
      return stats;
    },
    { total: 0, grazing: 0, resting: 0, walking: 0, escaping: 0, outside: 0 },
  );
}

export function cowSimulationLabel(mode: CowSimulationMode) {
  if (mode === 'outside') return 'Fuera de perimetro';
  if (mode === 'escaping') return 'Saliendo';
  if (mode === 'walking') return 'En movimiento';
  if (mode === 'resting') return 'Descansando';
  return 'Pastoreando';
}
