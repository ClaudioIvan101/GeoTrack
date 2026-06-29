import type { CategoriaAnimal } from '@/features/rodeo/types/animal.types';

export interface AuthSession {
  id?: string;
  accountId?: string;
  tenantId?: string;
  email: string;
  fullName: string;
  rememberMe: boolean;
  role?: string;
  token?: string;
  phone?: string;
  farm?: string;
  defaultLocation?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface RememberMe {
  enabled: boolean;
}

export type AppAlertType =
  | 'perimetro'
  | 'bateria'
  | 'veterinaria'
  | 'temperatura'
  | 'offline'
  | 'inactividad'
  | 'sin_animales';

export interface AlertFilterState {
  search: string;
  unreadOnly: boolean;
  type: AppAlertType | null;
}

export interface AppAlert {
  id: string;
  type: AppAlertType;
  title: string;
  animalId: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface AnimalFormDraft {
  nombre: string;
  caravana: string;
  categoria: CategoriaAnimal;
  raza: string;
  lote: string;
  pesoKg: string;
  sensorLoRaId: string;
  dispositivoId?: number;
}

export interface PerimeterVertex {
  x: number;
  y: number;
}

export interface PerimeterDraft {
  name: string;
  lotType: string;
  vertices: PerimeterVertex[];
}

export interface ResolvedAlert {
  id: string;
  type: AppAlertType;
  title: string;
  animalId: string;
  message: string;
  timestamp: string;
  resolvedAt: string;
  motivoResolucion: string;
  notasResolucion?: string;
  firmadoPor: string;
}
