import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import bearing from '@turf/bearing';
import centroid from '@turf/centroid';
import destination from '@turf/destination';
import { point, polygon } from '@turf/helpers';

import { colors } from '@/constants/colors';
import { DEFAULT_TENANT_ID } from '@/features/estancia-map/estanciaMap.service';
import { fromGeoJsonPolygon, toGeoJsonPolygon } from '@/features/estancia-map/geo';
import type { GeoJsonPolygon } from '@/features/estancia-map/types';
import type { MapAnimal, MapPotrero } from '@/features/mapa-geocerca/hooks/useMapData';
import type { Animal, CategoriaAnimal } from '@/features/rodeo/types/animal.types';
import { getJsonStorage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import type { AppAlert, AuthSession } from '@/types/app.types';

type AnimalRow = {
  id: number;
  estancia_id: number;
  caravana: string | null;
  nombre: string | null;
  categoria: string | null;
  raza: string | null;
  peso_kg: number | null;
  estado: string | null;
};

type PositionRow = {
  animal_id: number;
  tenant_id: string;
  estancia_id: number;
  potrero_id: number | null;
  lat: number | string;
  lng: number | string;
  battery_pct: number | string | null;
  is_inside: boolean | null;
  source: string | null;
  recorded_at: string | null;
};

type EstanciaRow = {
  id: number;
  tenant_id: string;
  nombre: string;
};

type EstanciaAccountRow = {
  estancia_id: string | number;
};

type PerimeterRow = {
  id: string;
  tenant_id: string;
  estancia_id: string;
  coordinates: GeoJsonPolygon;
};

type PotreroRow = {
  id: number | string;
  nombre: string;
  coordinates?: GeoJsonPolygon | null;
  estancia_id?: string | number | null;
};

type AlertRow = {
  id: string;
  tipo: string;
  severidad: string | null;
  estado: string;
  titulo: string | null;
  mensaje: string | null;
  animal_id: number | string | null;
  created_at: string | null;
};

export type GanadoContext = {
  tenantId: string;
  estanciaId: string;
  estanciaIdNumber: number;
  estanciaNombre: string;
};

export type GanadoData = {
  context: GanadoContext;
  inventoryAnimals: Animal[];
  mapAnimals: MapAnimal[];
  potreros: MapPotrero[];
  perimeter: MapPotrero | null;
  alerts: AppAlert[];
};

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase no esta configurado. Revisa EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

function toNumber(value: number | string | null | undefined, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeCategoria(value?: string | null): CategoriaAnimal {
  const raw = String(value ?? 'Vaca').trim().toLowerCase();
  if (raw.includes('vaquillona')) return 'Vaquillona';
  if (raw.includes('ternero')) return 'Ternero';
  if (raw.includes('toro')) return 'Toro';
  if (raw.includes('novillo')) return 'Novillo';
  return 'Vaca';
}

function toDbCategoria(value?: string | null) {
  return String(value ?? 'vaca').trim().toLowerCase();
}

function formatTimestamp(value?: string | null) {
  if (!value) return 'Ahora';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Ahora';
  return date.toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

async function readSelectedEstanciaId() {
  const selected = await getJsonStorage<{ id?: string | number; estancia_id?: string | number }>('geotrack/selectedEstablishment');
  const id = selected?.id ?? selected?.estancia_id;
  return id == null ? null : String(id);
}

export async function resolveGanadoContext(session?: AuthSession | null): Promise<GanadoContext> {
  const client = requireSupabase();
  const tenantId = session?.tenantId ?? DEFAULT_TENANT_ID;
  let estanciaId = await readSelectedEstanciaId();

  if (!estanciaId && session?.accountId) {
    const { data } = await client
      .from('estancia_accounts')
      .select('estancia_id')
      .eq('tenant_id', tenantId)
      .eq('account_id', session.accountId)
      .limit(1)
      .maybeSingle();
    estanciaId = data ? String((data as EstanciaAccountRow).estancia_id) : null;
  }

  if (!estanciaId) {
    const { data } = await client
      .from('estancias')
      .select('id')
      .eq('tenant_id', tenantId)
      .order('id', { ascending: true })
      .limit(1)
      .maybeSingle();
    estanciaId = data ? String((data as Pick<EstanciaRow, 'id'>).id) : '0';
  }

  let query = client.from('estancias').select('id, tenant_id, nombre').eq('tenant_id', tenantId);

  if (/^\d+$/.test(estanciaId)) {
    query = query.eq('id', Number(estanciaId));
  } else {
    const normalizedId = estanciaId.toLowerCase().replace(/[^a-z0-9]/g, '');
    let extId = `est-${normalizedId}`;
    if (normalizedId === 'lostalares') {
      extId = 'est-talares';
    } else if (normalizedId === 'lamargarita') {
      extId = 'est-margarita';
    }
    query = query.eq('external_id', extId);
  }

  const { data: estanciaData, error } = await query.maybeSingle();

  if (error) throw error;

  const estancia = estanciaData as EstanciaRow | null;
  return {
    tenantId,
    estanciaId: String(estancia?.id ?? estanciaId),
    estanciaIdNumber: 0,
    estanciaNombre: estancia?.nombre ?? 'ESTANCIA PRODUCTOR',
  };
}

function buildPerimeterPotrero(row: PerimeterRow | null): MapPotrero | null {
  if (!row?.coordinates) return null;
  const vertices = fromGeoJsonPolygon(row.coordinates);
  if (vertices.length < 3) return null;
  return {
    id: `perimeter-${row.estancia_id}`,
    nombre: 'Perimetro principal',
    vertices,
    color: 'rgba(169, 190, 119, 0.16)',
    state: 'ok',
  };
}

function buildMapPotrero(row: PotreroRow): MapPotrero | null {
  if (!row.coordinates) return null;
  const vertices = fromGeoJsonPolygon(row.coordinates);
  if (vertices.length < 3) return null;
  return {
    id: `potrero-${row.id}`,
    nombre: row.nombre,
    vertices,
    color: 'rgba(201, 130, 58, 0.16)',
    state: 'ok',
  };
}

function colorForAnimal(isInside: boolean) {
  return isInside ? colors.success : colors.alert;
}

function mapAlert(row: AlertRow): AppAlert {
  return {
    id: row.id,
    type: 'perimetro',
    title: row.titulo ?? 'Salida de perimetro',
    animalId: String(row.animal_id ?? 'SISTEMA'),
    message: row.mensaje ?? 'Un animal salio del perimetro.',
    timestamp: formatTimestamp(row.created_at),
    read: row.estado !== 'abierta',
  };
}

export async function listPerimeterAlerts(context: GanadoContext): Promise<AppAlert[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('alertas')
    .select('id, tipo, severidad, estado, titulo, mensaje, animal_id, created_at')
    .eq('estancia_id', Number(context.estanciaId))
    .eq('tipo', 'salida_geocerca')
    .in('estado', ['abierta', 'reconocida'])
    .order('created_at', { ascending: false });

  if (error) throw error;
  return ((data ?? []) as AlertRow[]).map(mapAlert);
}

export async function loadGanadoData(session?: AuthSession | null): Promise<GanadoData> {
  const client = requireSupabase();
  const context = await resolveGanadoContext(session);

  const [animalsResult, positionsResult, perimeterResult, potrerosResult, alerts] = await Promise.all([
    client
      .from('animales')
      .select('id, estancia_id, caravana, nombre, categoria, raza, peso_kg, estado')
      .eq('estancia_id', context.estanciaId)
      .eq('estado', 'activo')
      .order('caravana', { ascending: true }),
    client
      .from('animal_positions')
      .select('animal_id, tenant_id, estancia_id, potrero_id, lat, lng, battery_pct, is_inside, source, recorded_at')
      .eq('tenant_id', context.tenantId)
      .eq('estancia_id', context.estanciaId),
    client
      .from('estancia_perimeters')
      .select('id, tenant_id, estancia_id, coordinates')
      .eq('tenant_id', context.tenantId)
      .eq('estancia_id', context.estanciaId)
      .maybeSingle(),
    client
      .from('potreros')
      .select('id, nombre, coordinates, estancia_id')
      .eq('tenant_id', context.tenantId)
      .eq('estancia_id', context.estanciaId)
      .order('nombre', { ascending: true }),
    listPerimeterAlerts(context).catch(() => []),
  ]);

  if (animalsResult.error) throw animalsResult.error;
  if (positionsResult.error) throw positionsResult.error;
  if (perimeterResult.error) throw perimeterResult.error;
  if (potrerosResult.error) throw potrerosResult.error;

  const animalRows = (animalsResult.data ?? []) as AnimalRow[];
  const positions = new Map(((positionsResult.data ?? []) as PositionRow[]).map((positionRow) => [String(positionRow.animal_id), positionRow]));
  const potreroRows = (potrerosResult.data ?? []) as PotreroRow[];
  const potreros = new Map(potreroRows.map((potrero) => [String(potrero.id), potrero.nombre]));
  const perimeter = buildPerimeterPotrero(perimeterResult.data as PerimeterRow | null);
  const potreroPolygons = potreroRows.map(buildMapPotrero).filter((p): p is MapPotrero => p !== null);

  const inventoryAnimals = animalRows.map((animal): Animal => {
    const positionRow = positions.get(String(animal.id));
    const isInside = positionRow?.is_inside !== false;
    const potreroName = positionRow?.potrero_id ? potreros.get(String(positionRow.potrero_id)) : null;
    return {
      id: String(animal.id),
      nombre: animal.nombre || animal.caravana || `Animal ${animal.id}`,
      caravana: animal.caravana || String(animal.id),
      categoria: normalizeCategoria(animal.categoria),
      raza: animal.raza || 'Sin raza',
      lote: isInside ? potreroName ?? 'Perimetro principal' : 'Fuera de perimetro',
      pesoKg: toNumber(animal.peso_kg),
      bateria: Math.round(toNumber(positionRow?.battery_pct, 0)),
      estado: isInside ? 'ok' : 'alerta',
    };
  });

  const mapAnimals = animalRows.flatMap((animal): MapAnimal[] => {
    const positionRow = positions.get(String(animal.id));
    if (!positionRow) return [];

    const isInside = positionRow.is_inside !== false;
    const potreroName = positionRow.potrero_id ? potreros.get(String(positionRow.potrero_id)) : null;
    return [{
      id: String(animal.id),
      nombre: animal.nombre || animal.caravana || `Animal ${animal.id}`,
      caravana: animal.caravana || String(animal.id),
      estado: isInside ? 'ok' : 'alerta',
      bateria: Math.round(toNumber(positionRow.battery_pct, 0)),
      potrero: isInside ? potreroName ?? perimeter?.nombre ?? 'Perimetro principal' : 'Fuera de perimetro',
      ultimaLectura: formatTimestamp(positionRow.recorded_at),
      coordenadas: {
        latitude: toNumber(positionRow.lat),
        longitude: toNumber(positionRow.lng),
      },
      color: colorForAnimal(isInside),
    }];
  });

  return {
    context,
    inventoryAnimals,
    mapAnimals,
    potreros: [...(perimeter ? [perimeter] : []), ...potreroPolygons],
    perimeter,
    alerts,
  };
}

function toTurfPolygon(potrero: MapPotrero) {
  return polygon([toGeoJsonPolygon(potrero.vertices).coordinates[0]]);
}

function makeOutsidePoint(origin: { latitude: number; longitude: number }, potrero: MapPotrero) {
  const poly = toTurfPolygon(potrero);
  const centerCoords = centroid(poly).geometry.coordinates;
  const originPoint = point([origin.longitude, origin.latitude]);
  const centerPoint = point(centerCoords);
  let heading = bearing(centerPoint, originPoint);

  for (const meters of [90, 140, 220, 360, 520]) {
    const candidate = destination(originPoint, meters / 1000, heading, { units: 'kilometers' });
    if (!booleanPointInPolygon(candidate, poly)) {
      const [longitude, latitude] = candidate.geometry.coordinates;
      return { latitude, longitude };
    }
  }

  const farthestVertex = potrero.vertices.reduce((selected, vertex) => {
    const vertexPoint = point([vertex.longitude, vertex.latitude]);
    const candidateHeading = bearing(centerPoint, vertexPoint);
    const candidate = destination(vertexPoint, 0.12, candidateHeading, { units: 'kilometers' });
    const isOutside = !booleanPointInPolygon(candidate, poly);
    if (isOutside) return candidate;
    return selected;
  }, null as ReturnType<typeof destination> | null);

  if (farthestVertex) {
    const [longitude, latitude] = farthestVertex.geometry.coordinates;
    return { latitude, longitude };
  }

  heading = (heading + 180) % 360;
  const fallback = destination(originPoint, 0.6, heading, { units: 'kilometers' });
  const [longitude, latitude] = fallback.geometry.coordinates;
  return { latitude, longitude };
}

export async function forceSupabasePerimeterExit(payload: {
  session?: AuthSession | null;
  animal: MapAnimal;
  perimeter: MapPotrero;
}) {
  const client = requireSupabase();
  const context = await resolveGanadoContext(payload.session);
  const previousPosition = payload.animal.coordenadas;
  const nextPosition = makeOutsidePoint(previousPosition, payload.perimeter);
  const now = new Date().toISOString();
  const label = payload.animal.nombre || payload.animal.caravana || `Animal ${payload.animal.id}`;

  const { error: positionError } = await client
    .from('animal_positions')
    .update({
      lat: nextPosition.latitude,
      lng: nextPosition.longitude,
      is_inside: false,
      source: 'simulacion_perimetro',
      recorded_at: now,
      updated_at: now,
    })
    .eq('tenant_id', context.tenantId)
    .eq('estancia_id', Number(context.estanciaId))
    .eq('animal_id', Number(payload.animal.id));

  if (positionError) throw positionError;

  const { error: alertError } = await client.from('alertas').insert({
    estancia_id: Number(context.estanciaId),
    animal_id: Number(payload.animal.id),
    tipo: 'salida_geocerca',
    severidad: 'critica',
    estado: 'abierta',
    titulo: 'Salida de geocerca',
    mensaje: `${label} salio del perimetro de ${context.estanciaNombre}`,
    fecha_hora_apertura: now,
    metadata: {
      lat: nextPosition.latitude,
      lng: nextPosition.longitude,
      previousPosition,
      nextPosition,
      source: 'simulacion_perimetro',
    },
  });

  if (alertError) throw alertError;

  return { context, previousPosition, nextPosition };
}

export async function markSupabaseAlertRead(id: string) {
  const client = requireSupabase();
  const { error } = await client.from('alertas').update({ estado: 'reconocida', updated_at: new Date().toISOString() }).eq('id', id);
  if (error) throw error;
}

export async function closeSupabaseAlert(id: string) {
  const client = requireSupabase();
  const { error } = await client.from('alertas').update({ estado: 'cerrada', updated_at: new Date().toISOString() }).eq('id', id);
  if (error) throw error;
}

export async function createSupabaseAnimal(session: AuthSession | null, animal: Animal) {
  const client = requireSupabase();
  const context = await resolveGanadoContext(session);
  const { data, error } = await client
    .from('animales')
    .insert({
      estancia_id: context.estanciaId,
      nombre: animal.nombre,
      caravana: animal.caravana,
      categoria: toDbCategoria(animal.categoria),
      raza: animal.raza,
      peso_kg: animal.pesoKg,
      estado: 'activo',
    })
    .select('id')
    .single();

  if (error) throw error;
  const animalId = String((data as any).id);

  const positionError = await client.from('animal_positions').insert({
    animal_id: Number(animalId),
    tenant_id: context.tenantId,
    estancia_id: Number(context.estanciaId),
    lat: -34.611,
    lng: -58.381,
    battery_pct: 100,
    is_inside: true,
    source: 'registration',
    recorded_at: new Date().toISOString(),
  }).maybeSingle().then((r) => r.error);

  if (positionError) throw positionError;
  return animalId;
}

export async function updateSupabaseAnimal(id: string, patch: Partial<Animal>) {
  const client = requireSupabase();
  const row: Record<string, unknown> = {};
  if (patch.nombre !== undefined) row.nombre = patch.nombre;
  if (patch.caravana !== undefined) row.caravana = patch.caravana;
  if (patch.categoria !== undefined) row.categoria = toDbCategoria(patch.categoria);
  if (patch.raza !== undefined) row.raza = patch.raza;
  if (patch.pesoKg !== undefined) row.peso_kg = patch.pesoKg;
  if (Object.keys(row).length === 0) return;

  const { error } = await client.from('animales').update(row).eq('id', id);
  if (error) throw error;
}

export async function deactivateSupabaseAnimal(id: string) {
  const client = requireSupabase();
  const { error } = await client.from('animales').update({ estado: 'inactivo' }).eq('id', id);
  if (error) throw error;
}
