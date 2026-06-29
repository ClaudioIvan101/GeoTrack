export type SuperAdminRole = 'superadmin' | 'dueno';

export type MockAccount = {
  id: string;
  nombre: string;
  email: string;
  rol: SuperAdminRole;
  estado: 'activo' | 'inactivo' | 'pendiente';
  estanciaIds: string[];
  ultimoAcceso: string;
};

export type MockEstancia = {
  id: string;
  nombre: string;
  provincia: string;
  localidad: string;
  hectareas: number;
  estado: 'activa' | 'pendiente_configuracion' | 'inactiva';
  ownerAccountId?: string;
  perimetroBloqueado: boolean;
  potrerosCount: number;
  animalesCount: number;
};

export const mockAccounts: MockAccount[] = [
  {
    id: 'acc-superadmin',
    nombre: 'Axel Administrador',
    email: 'admin@geotrack.com',
    rol: 'superadmin',
    estado: 'activo',
    estanciaIds: ['est-ombu', 'est-talares', 'est-margarita', 'est-norte'],
    ultimoAcceso: 'Hoy, 09:42',
  },
  {
    id: 'acc-videla',
    nombre: 'Gregorio Videla',
    email: 'gregorio@estanciaombu.com',
    rol: 'dueno',
    estado: 'activo',
    estanciaIds: ['est-ombu'],
    ultimoAcceso: 'Hoy, 08:10',
  },
  {
    id: 'acc-alvarez',
    nombre: 'Sofia Alvarez',
    email: 'sofia@lostalares.com',
    rol: 'dueno',
    estado: 'pendiente',
    estanciaIds: ['est-talares'],
    ultimoAcceso: 'Invitacion enviada',
  },
  {
    id: 'acc-rojas',
    nombre: 'Martin Rojas',
    email: 'martin@lamargarita.com',
    rol: 'dueno',
    estado: 'inactivo',
    estanciaIds: ['est-margarita'],
    ultimoAcceso: '12 Jun, 18:21',
  },
  {
    id: 'acc-pereyra',
    nombre: 'Clara Pereyra',
    email: 'clara@ganaderanorte.com',
    rol: 'dueno',
    estado: 'activo',
    estanciaIds: ['est-norte'],
    ultimoAcceso: 'Ayer, 17:02',
  },
];

export const mockEstancias: MockEstancia[] = [
  {
    id: 'est-ombu',
    nombre: 'Estancia El Ombu',
    provincia: 'Corrientes',
    localidad: 'Mercedes',
    hectareas: 1240,
    estado: 'activa',
    ownerAccountId: 'acc-videla',
    perimetroBloqueado: true,
    potrerosCount: 8,
    animalesCount: 426,
  },
  {
    id: 'est-talares',
    nombre: 'Los Talares',
    provincia: 'Chaco',
    localidad: 'Resistencia',
    hectareas: 680,
    estado: 'pendiente_configuracion',
    ownerAccountId: 'acc-alvarez',
    perimetroBloqueado: false,
    potrerosCount: 0,
    animalesCount: 0,
  },
  {
    id: 'est-margarita',
    nombre: 'La Margarita',
    provincia: 'Santa Fe',
    localidad: 'Reconquista',
    hectareas: 930,
    estado: 'inactiva',
    ownerAccountId: 'acc-rojas',
    perimetroBloqueado: true,
    potrerosCount: 5,
    animalesCount: 214,
  },
  {
    id: 'est-norte',
    nombre: 'Ganadera del Norte',
    provincia: 'Formosa',
    localidad: 'Pirane',
    hectareas: 1720,
    estado: 'activa',
    ownerAccountId: 'acc-pereyra',
    perimetroBloqueado: true,
    potrerosCount: 11,
    animalesCount: 782,
  },
];

export function getAccountName(accountId?: string) {
  return mockAccounts.find((account) => account.id === accountId)?.nombre ?? 'Sin dueño asignado';
}

export function getEstanciaName(estanciaId: string) {
  return mockEstancias.find((estancia) => estancia.id === estanciaId)?.nombre ?? 'Estancia no encontrada';
}

export function getAccountEstancias(account: MockAccount) {
  return mockEstancias.filter((estancia) => account.estanciaIds.includes(estancia.id));
}

export function statusLabel(status: MockAccount['estado'] | MockEstancia['estado']) {
  if (status === 'activo' || status === 'activa') return 'Activo';
  if (status === 'pendiente' || status === 'pendiente_configuracion') return 'Pendiente';
  return 'Inactivo';
}

export function statusColor(status: MockAccount['estado'] | MockEstancia['estado']) {
  if (status === 'activo' || status === 'activa') return '#22C55E';
  if (status === 'pendiente' || status === 'pendiente_configuracion') return '#F59E0B';
  return '#EF4444';
}
