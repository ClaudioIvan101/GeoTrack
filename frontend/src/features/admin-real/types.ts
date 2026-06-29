export type AdminRole = 'superadmin' | 'dueno';
export type AccountStatus = 'activo' | 'pendiente' | 'inactivo';
export type EstanciaStatus = 'activa' | 'pendiente_configuracion' | 'inactiva';

export type AdminEstanciaSummary = {
  id: string;
  tenantId: string;
  externalId: string;
  nombre: string;
  provincia: string;
  localidad: string;
  hectareas: number;
  estado: EstanciaStatus;
  ownerAccountId?: string | null;
  ownerName?: string | null;
  perimetroBloqueado: boolean;
  potrerosCount: number;
  animalesCount: number;
};

export type AdminAccount = {
  id: string;
  tenantId: string;
  authUserId?: string | null;
  nombre: string;
  email: string;
  phone?: string | null;
  role: AdminRole;
  estado: AccountStatus;
  ultimoAcceso?: string | null;
  estanciaIds: string[];
  estancias: AdminEstanciaSummary[];
};

export type TenantSummary = {
  tenantId: string;
  accountsTotal: number;
  activeAccounts: number;
  pendingAccounts: number;
  estanciasTotal: number;
  activeEstancias: number;
  configuredPerimeters: number;
  pendingPerimeters: number;
  potrerosTotal: number;
};

export type AccountInvitation = {
  id: string;
  tenantId: string;
  accountId: string;
  email: string;
  estado: 'pendiente' | 'enviada' | 'aceptada' | 'cancelada' | 'expirada';
  expiresAt?: string | null;
};

export type CreatePendingAccountInput = {
  tenantId: string;
  nombre: string;
  email: string;
  phone?: string;
  role: AdminRole;
  estado: AccountStatus;
  estanciaId?: string | null;
};

export type UpdateAccountInput = {
  nombre: string;
  email: string;
  phone?: string | null;
  role: AdminRole;
  estado: AccountStatus;
};

export type UpsertEstanciaInput = {
  tenantId: string;
  nombre: string;
  provincia: string;
  localidad: string;
  hectareas: number;
  estado: EstanciaStatus;
  ownerAccountId?: string | null;
};
