import { supabase } from '@/lib/supabase';

import type { EstanciaMapData, EstanciaPerimeter, GeoJsonPolygon, Potrero } from './types';

export const DEFAULT_TENANT_ID = '00000000-0000-4000-8000-000000000001';

type PerimeterRow = {
  id: string;
  tenant_id: string;
  estancia_id: string;
  coordinates: GeoJsonPolygon;
  created_by?: string | null;
  updated_by?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

type PotreroRow = {
  id: string;
  tenant_id: string;
  estancia_id: string;
  nombre: string;
  coordinates: GeoJsonPolygon;
  estado: 'activo' | 'inactivo';
  created_by?: string | null;
  updated_by?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase no esta configurado. Revisa EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

function toSupabaseUserId(userId?: string | null) {
  if (!userId) return null;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId) ? userId : null;
}

function toSupabaseUuid(id?: string | null, fallback = DEFAULT_TENANT_ID) {
  if (!id) return fallback;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id) ? id : fallback;
}

function mapPerimeter(row: PerimeterRow): EstanciaPerimeter {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    estanciaId: row.estancia_id,
    coordinates: row.coordinates,
    createdBy: row.created_by,
    updatedBy: row.updated_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPotrero(row: PotreroRow): Potrero {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    estanciaId: row.estancia_id,
    nombre: row.nombre,
    coordinates: row.coordinates,
    estado: row.estado,
    createdBy: row.created_by,
    updatedBy: row.updated_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function loadEstanciaMap(estanciaId: string, tenantId = DEFAULT_TENANT_ID): Promise<EstanciaMapData> {
  const client = requireSupabase();
  const validatedTenantId = toSupabaseUuid(tenantId, DEFAULT_TENANT_ID);
  const [perimeterResult, potrerosResult] = await Promise.all([
    client.from('estancia_perimeters').select('*').eq('tenant_id', validatedTenantId).eq('estancia_id', estanciaId).maybeSingle(),
    client.from('potreros').select('*').eq('tenant_id', validatedTenantId).eq('estancia_id', estanciaId).order('nombre', { ascending: true }),
  ]);

  if (perimeterResult.error) {
    throw new Error(`${perimeterResult.error.message} (${perimeterResult.error.details || 'No details'})`);
  }
  if (potrerosResult.error) {
    throw new Error(`${potrerosResult.error.message} (${potrerosResult.error.details || 'No details'})`);
  }

  return {
    perimeter: perimeterResult.data ? mapPerimeter(perimeterResult.data as PerimeterRow) : null,
    potreros: ((potrerosResult.data ?? []) as PotreroRow[]).map(mapPotrero),
  };
}

export async function saveEstanciaPerimeter(payload: {
  tenantId?: string;
  estanciaId: string;
  coordinates: GeoJsonPolygon;
  userId?: string | null;
}): Promise<EstanciaPerimeter> {
  const client = requireSupabase();
  const supabaseUserId = toSupabaseUserId(payload.userId);
  const validatedTenantId = toSupabaseUuid(payload.tenantId, DEFAULT_TENANT_ID);
  
  let { data, error } = await client
    .from('estancia_perimeters')
    .upsert(
      {
        estancia_id: payload.estanciaId,
        tenant_id: validatedTenantId,
        coordinates: payload.coordinates,
        created_by: supabaseUserId,
        updated_by: supabaseUserId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'tenant_id,estancia_id' },
    )
    .select('*')
    .single();

  if (error && (error.code === '23503' || error.message?.includes('foreign key'))) {
    const retryResult = await client
      .from('estancia_perimeters')
      .upsert(
        {
          estancia_id: payload.estanciaId,
          tenant_id: validatedTenantId,
          coordinates: payload.coordinates,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'tenant_id,estancia_id' },
      )
      .select('*')
      .single();
    data = retryResult.data;
    error = retryResult.error;
  }

  if (error) {
    throw new Error(`${error.message} (${error.details || error.hint || 'No details'})`);
  }
  return mapPerimeter(data as PerimeterRow);
}

export async function deleteEstanciaPerimeter(estanciaId: string, tenantId = DEFAULT_TENANT_ID) {
  const client = requireSupabase();
  const validatedTenantId = toSupabaseUuid(tenantId, DEFAULT_TENANT_ID);
  const { error } = await client.from('estancia_perimeters').delete().eq('tenant_id', validatedTenantId).eq('estancia_id', estanciaId);
  if (error) {
    throw new Error(`${error.message} (${error.details || 'No details'})`);
  }
}

export async function savePotrero(payload: {
  id?: string | null;
  tenantId?: string;
  estanciaId: string;
  nombre: string;
  coordinates: GeoJsonPolygon;
  userId?: string | null;
}): Promise<Potrero> {
  const client = requireSupabase();
  const supabaseUserId = toSupabaseUserId(payload.userId);
  const validatedTenantId = toSupabaseUuid(payload.tenantId, DEFAULT_TENANT_ID);
  
  const row: Record<string, unknown> = {
    tenant_id: validatedTenantId,
    estancia_id: payload.estanciaId,
    nombre: payload.nombre,
    coordinates: payload.coordinates,
    estado: 'activo' as const,
    updated_by: supabaseUserId,
    updated_at: new Date().toISOString(),
    ...(payload.id ? { id: payload.id } : { created_by: supabaseUserId }),
  };

  let { data, error } = await client.from('potreros').upsert(row as any).select('*').single();
  
  if (error && (error.code === '23503' || error.message?.includes('foreign key'))) {
    const fallbackRow = {
      tenant_id: validatedTenantId,
      estancia_id: payload.estanciaId,
      nombre: payload.nombre,
      coordinates: payload.coordinates,
      estado: 'activo' as const,
      updated_at: new Date().toISOString(),
      ...(payload.id ? { id: payload.id } : {}),
    };
    const retryResult = await client.from('potreros').upsert(fallbackRow as any).select('*').single();
    data = retryResult.data;
    error = retryResult.error;
  }

  if (error) {
    throw new Error(`${error.message} (${error.details || error.hint || 'No details'})`);
  }
  return mapPotrero(data as PotreroRow);
}

export async function deletePotrero(id: string) {
  const client = requireSupabase();
  const { error } = await client.from('potreros').delete().eq('id', id);
  if (error) {
    throw new Error(`${error.message} (${error.details || 'No details'})`);
  }
}
