import { supabase } from '@/lib/supabase';
import { DEFAULT_TENANT_ID } from '@/features/estancia-map/estanciaMap.service';

import type {
  AccountInvitation,
  AdminAccount,
  AdminEstanciaSummary,
  CreatePendingAccountInput,
  TenantSummary,
  UpdateAccountInput,
  UpsertEstanciaInput,
} from './types';

type AccountRow = {
  id: string;
  tenant_id: string;
  auth_user_id?: string | null;
  email: string;
  nombre: string;
  phone?: string | null;
  role: AdminAccount['role'];
  estado: AdminAccount['estado'];
  ultimo_acceso?: string | null;
};

type EstanciaRow = {
  id: string | number;
  tenant_id: string;
  external_id: string;
  nombre: string;
  provincia?: string | null;
  localidad?: string | null;
  hectareas?: number | string | null;
  estado: AdminEstanciaSummary['estado'];
};

type EstanciaAccountRow = {
  account_id: string;
  estancia_id: string;
  role: AdminAccount['role'];
};

type PerimeterRow = {
  estancia_id: string;
};

type PotreroRow = {
  estancia_id: string;
};

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase no esta configurado.');
  }
  return supabase;
}

function toNumber(value: number | string | null | undefined) {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  return Number(value) || 0;
}

function normalizeEstancia(row: EstanciaRow, perimeterIds: Set<string>, potreroCounts: Map<string, number>, owner?: AccountRow | null): AdminEstanciaSummary {
  const id = String(row.id);
  return {
    id,
    tenantId: row.tenant_id,
    externalId: row.external_id,
    nombre: row.nombre,
    provincia: row.provincia ?? '',
    localidad: row.localidad ?? '',
    hectareas: toNumber(row.hectareas),
    estado: row.estado,
    ownerAccountId: owner?.id ?? null,
    ownerName: owner?.nombre ?? null,
    perimetroBloqueado: perimeterIds.has(id) || perimeterIds.has(row.external_id),
    potrerosCount: (potreroCounts.get(id) ?? 0) + (potreroCounts.get(row.external_id) ?? 0),
    animalesCount: 0,
  };
}

function statusLabel(status: string) {
  if (status === 'activo' || status === 'activa') return 'Activo';
  if (status === 'pendiente' || status === 'pendiente_configuracion') return 'Pendiente';
  return 'Inactivo';
}

async function loadMapStats(tenantId: string) {
  const client = requireSupabase();
  const [perimeters, potreros] = await Promise.all([
    client.from('estancia_perimeters').select('estancia_id').eq('tenant_id', tenantId),
    client.from('potreros').select('estancia_id').eq('tenant_id', tenantId),
  ]);
  if (perimeters.error) throw perimeters.error;
  if (potreros.error) throw potreros.error;

  const perimeterIds = new Set(((perimeters.data ?? []) as PerimeterRow[]).map((item) => item.estancia_id));
  const potreroCounts = new Map<string, number>();
  ((potreros.data ?? []) as PotreroRow[]).forEach((item) => {
    potreroCounts.set(item.estancia_id, (potreroCounts.get(item.estancia_id) ?? 0) + 1);
  });
  return { perimeterIds, potreroCounts };
}

export async function listEstancias(tenantId = DEFAULT_TENANT_ID): Promise<AdminEstanciaSummary[]> {
  const client = requireSupabase();
  const [estanciasResult, accountsResult, linksResult, mapStats] = await Promise.all([
    client.from('estancias').select('*').eq('tenant_id', tenantId).order('nombre', { ascending: true }),
    client.from('accounts').select('*').eq('tenant_id', tenantId),
    client.from('estancia_accounts').select('account_id, estancia_id, role').eq('tenant_id', tenantId),
    loadMapStats(tenantId),
  ]);

  if (estanciasResult.error) throw estanciasResult.error;
  if (accountsResult.error) throw accountsResult.error;
  if (linksResult.error) throw linksResult.error;

  const accounts = ((accountsResult.data ?? []) as AccountRow[]);
  const ownerLinks = ((linksResult.data ?? []) as EstanciaAccountRow[]).filter((link) => link.role === 'dueno');

  return ((estanciasResult.data ?? []) as EstanciaRow[]).map((row) => {
    const ownerLink = ownerLinks.find((link) => link.estancia_id === String(row.id));
    const owner = ownerLink ? accounts.find((account) => account.id === ownerLink.account_id) : null;
    return normalizeEstancia(row, mapStats.perimeterIds, mapStats.potreroCounts, owner);
  });
}

export async function getEstancia(id: string, tenantId = DEFAULT_TENANT_ID) {
  const estancias = await listEstancias(tenantId);
  const estancia = estancias.find((item) => item.id === id || item.externalId === id);
  if (!estancia) throw new Error('Estancia no encontrada.');
  return estancia;
}

export async function listAccounts(tenantId = DEFAULT_TENANT_ID): Promise<AdminAccount[]> {
  const client = requireSupabase();
  const [accountsResult, estancias, linksResult] = await Promise.all([
    client.from('accounts').select('*').eq('tenant_id', tenantId).order('nombre', { ascending: true }),
    listEstancias(tenantId),
    client.from('estancia_accounts').select('account_id, estancia_id, role').eq('tenant_id', tenantId),
  ]);

  if (accountsResult.error) throw accountsResult.error;
  if (linksResult.error) throw linksResult.error;

  const links = (linksResult.data ?? []) as EstanciaAccountRow[];
  return ((accountsResult.data ?? []) as AccountRow[]).map((row) => {
    const assignedIds = links.filter((link) => link.account_id === row.id).map((link) => link.estancia_id);
    return {
      id: row.id,
      tenantId: row.tenant_id,
      authUserId: row.auth_user_id,
      nombre: row.nombre,
      email: row.email,
      phone: row.phone,
      role: row.role,
      estado: row.estado,
      ultimoAcceso: row.ultimo_acceso,
      estanciaIds: assignedIds,
      estancias: estancias.filter((estancia) => assignedIds.includes(estancia.id)),
    };
  });
}

export async function getAccount(id: string, tenantId = DEFAULT_TENANT_ID) {
  const accounts = await listAccounts(tenantId);
  const account = accounts.find((item) => item.id === id);
  if (!account) throw new Error('Cuenta no encontrada.');
  return account;
}

export async function createPendingAccount(input: CreatePendingAccountInput): Promise<AdminAccount> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('accounts')
    .insert({
      tenant_id: input.tenantId,
      nombre: input.nombre.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone?.trim() || null,
      role: input.role,
      estado: input.estado,
    })
    .select('*')
    .single();

  if (error) throw error;
  const account = data as AccountRow;

  if (input.estanciaId) {
    await assignAccountToEstancia(input.tenantId, account.id, input.estanciaId, input.role);
  }

  await client.from('account_invitations').insert({
    tenant_id: input.tenantId,
    account_id: account.id,
    email: account.email,
    estado: 'pendiente',
    expires_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
  });

  return getAccount(account.id, input.tenantId);
}

export async function updateAccount(id: string, tenantId: string, input: UpdateAccountInput) {
  const client = requireSupabase();
  const { error } = await client
    .from('accounts')
    .update({
      nombre: input.nombre.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone?.trim() || null,
      role: input.role,
      estado: input.estado,
      updated_at: new Date().toISOString(),
    })
    .eq('tenant_id', tenantId)
    .eq('id', id);

  if (error) throw error;
  return getAccount(id, tenantId);
}

export async function assignAccountToEstancia(tenantId: string, accountId: string, estanciaId: string, role: AdminAccount['role'] = 'dueno') {
  const client = requireSupabase();
  const { error } = await client.from('estancia_accounts').upsert({
    tenant_id: tenantId,
    account_id: accountId,
    estancia_id: estanciaId,
    role,
  });
  if (error) throw error;
}

export async function removeAccountFromEstancia(tenantId: string, accountId: string, estanciaId: string) {
  const client = requireSupabase();
  const { error } = await client
    .from('estancia_accounts')
    .delete()
    .eq('tenant_id', tenantId)
    .eq('account_id', accountId)
    .eq('estancia_id', estanciaId);
  if (error) throw error;
}

export async function createEstancia(input: UpsertEstanciaInput) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('estancias')
    .insert({
      tenant_id: input.tenantId,
      external_id: `est-${Date.now()}`,
      nombre: input.nombre.trim(),
      provincia: input.provincia.trim(),
      localidad: input.localidad.trim(),
      hectareas: input.hectareas,
      estado: input.estado,
    })
    .select('*')
    .single();
  if (error) throw error;

  const estancia = data as EstanciaRow;
  if (input.ownerAccountId) {
    await assignAccountToEstancia(input.tenantId, input.ownerAccountId, String(estancia.id), 'dueno');
  }
  return getEstancia(String(estancia.id), input.tenantId);
}

export async function updateEstancia(id: string, input: UpsertEstanciaInput) {
  const client = requireSupabase();
  const { error } = await client
    .from('estancias')
    .update({
      nombre: input.nombre.trim(),
      provincia: input.provincia.trim(),
      localidad: input.localidad.trim(),
      hectareas: input.hectareas,
      estado: input.estado,
      updated_at: new Date().toISOString(),
    })
    .eq('tenant_id', input.tenantId)
    .eq('id', id);
  if (error) throw error;

  if (input.ownerAccountId) {
    await assignAccountToEstancia(input.tenantId, input.ownerAccountId, id, 'dueno');
  }
  return getEstancia(id, input.tenantId);
}

export async function getDashboardSummary(tenantId = DEFAULT_TENANT_ID): Promise<TenantSummary> {
  const [accounts, estancias] = await Promise.all([listAccounts(tenantId), listEstancias(tenantId)]);
  return {
    tenantId,
    accountsTotal: accounts.length,
    activeAccounts: accounts.filter((account) => account.estado === 'activo').length,
    pendingAccounts: accounts.filter((account) => account.estado === 'pendiente').length,
    estanciasTotal: estancias.length,
    activeEstancias: estancias.filter((estancia) => estancia.estado === 'activa').length,
    configuredPerimeters: estancias.filter((estancia) => estancia.perimetroBloqueado).length,
    pendingPerimeters: estancias.filter((estancia) => !estancia.perimetroBloqueado).length,
    potrerosTotal: estancias.reduce((total, estancia) => total + estancia.potrerosCount, 0),
  };
}

export async function listInvitations(tenantId = DEFAULT_TENANT_ID): Promise<AccountInvitation[]> {
  const client = requireSupabase();
  const { data, error } = await client.from('account_invitations').select('*').eq('tenant_id', tenantId);
  if (error) throw error;
  return (data ?? []).map((row: any) => ({
    id: row.id,
    tenantId: row.tenant_id,
    accountId: row.account_id,
    email: row.email,
    estado: row.estado,
    expiresAt: row.expires_at,
  }));
}

export { DEFAULT_TENANT_ID, statusLabel };
