import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import type { Animal } from '@/features/rodeo/types/animal.types';
import { MOCK_ANIMALES } from '@/mocks/estancia.mock';
import type { AppAlert, AuthSession, LoginPayload, PerimeterDraft, RegisterPayload, ResolvedAlert } from '@/types/app.types';
import { getJsonStorage, removeStorage, setJsonStorage } from '@/lib/storage';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/api/client';

export type Baja = {
  id: string;
  animalId: string;
  nombre: string;
  caravana: string;
  raza: string;
  categoria: string;
  lote?: string;
  collarId?: string;
  motivo: 'muerte' | 'venta' | 'perdida' | 'retiro';
  causaEspecifica?: string;
  destino?: string;
  fecha: string;
  notas?: string;
};

const STORAGE_KEYS = {
  session: 'yalerta/session',
  animals: 'yalerta/animals',
  alerts: 'yalerta/alerts',
  perimeters: 'yalerta/perimeters',
  bajas: 'yalerta/bajas',
  resolvedAlerts: 'yalerta/resolved_alerts',
  deletedAnimals: 'yalerta/deleted_animals',
} as const;

type BackendAlert = {
  id: string;
  tipo: 'salida_geocerca' | 'bateria_baja' | 'sin_senal' | 'sanitaria';
  titulo: string;
  mensaje: string;
  estado: 'abierta' | 'reconocida' | 'cerrada';
  timestamp: string;
  animalId?: string;
  animalCaravana?: string;
};

type AppContextValue = {
  hydrating: boolean;
  session: AuthSession | null;
  animals: Animal[];
  alerts: AppAlert[];
  perimeters: PerimeterDraft[];
  bajas: Baja[];
  resolvedAlerts: ResolvedAlert[];
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  addAnimal: (animal: Animal) => Promise<void>;
  updateAnimal: (id: string, patch: Partial<Animal>) => Promise<void>;
  deleteAnimal: (id: string, bajaDetails?: Omit<Baja, 'id' | 'animalId' | 'nombre' | 'caravana' | 'raza' | 'categoria' | 'lote' | 'collarId'>) => Promise<void>;
  addPerimeter: (perimeter: PerimeterDraft) => Promise<void>;
  refreshData: () => Promise<void>;
  markAllAlertsRead: () => Promise<void>;
  markAlertRead: (id: string) => Promise<void>;
  resolveAlert: (id: string, details: { motivo: string; notas?: string; operador?: string }) => Promise<void>;
  updateProfile: (profile: Partial<AuthSession>) => Promise<void>;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

function mapAlertType(tipo: BackendAlert['tipo']): AppAlert['type'] {
  if (tipo === 'salida_geocerca') return 'perimetro';
  if (tipo === 'bateria_baja') return 'bateria';
  if (tipo === 'sin_senal') return 'offline';
  return 'veterinaria';
}

function mapBackendAlert(alert: BackendAlert): AppAlert {
  return {
    id: alert.id,
    type: mapAlertType(alert.tipo),
    title: alert.titulo,
    animalId: alert.animalCaravana ?? alert.animalId ?? 'SISTEMA',
    message: alert.mensaje,
    timestamp: alert.timestamp,
    read: alert.estado !== 'abierta',
  };
}

function buildNoAnimalsAlert(): AppAlert {
  return {
    id: 'alert-empty-herd',
    type: 'sin_animales',
    title: 'Sin animales registrados',
    animalId: 'SISTEMA',
    message: 'Registra el primer animal para activar monitoreo y alertas operativas.',
    timestamp: 'Ahora',
    read: false,
  };
}

export function AppProvider({ children }: PropsWithChildren) {
  const [hydrating, setHydrating] = useState(true);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [animals, setAnimals] = useState<Animal[]>(MOCK_ANIMALES);
  const [alerts, setAlerts] = useState<AppAlert[]>([]);
  const [perimeters, setPerimeters] = useState<PerimeterDraft[]>([]);
  const [bajas, setBajas] = useState<Baja[]>([]);
  const [resolvedAlerts, setResolvedAlerts] = useState<ResolvedAlert[]>([]);
  const [deletedAnimalIds, setDeletedAnimalIds] = useState<string[]>([]);
  const deletedAnimalIdsRef = useRef<string[]>([]);

  const refreshData = useCallback(async () => {
    const [apiAnimals, apiAlerts] = await Promise.all([
      apiGet<{ animales: Animal[] }>('/animales').catch(() => null),
      apiGet<{ alertas: BackendAlert[] }>('/alertas').catch(() => null),
    ]);

    if (apiAnimals?.animales) {
      const nextAnimals = apiAnimals.animales.filter((animal) => !deletedAnimalIdsRef.current.includes(animal.id));
      setAnimals(nextAnimals);
      await setJsonStorage(STORAGE_KEYS.animals, nextAnimals);
    }

    if (apiAlerts?.alertas) {
      const mapped = apiAlerts.alertas.map(mapBackendAlert);
      setAlerts(mapped);
      await setJsonStorage(STORAGE_KEYS.alerts, mapped);
    }
  }, []);

  useEffect(() => {
    deletedAnimalIdsRef.current = deletedAnimalIds;
  }, [deletedAnimalIds]);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const [storedSession, storedAnimals, storedAlerts, storedPerimeters, storedBajas, storedResolved] = await Promise.all([
          getJsonStorage<AuthSession>(STORAGE_KEYS.session),
          getJsonStorage<Animal[]>(STORAGE_KEYS.animals),
          getJsonStorage<AppAlert[]>(STORAGE_KEYS.alerts),
          getJsonStorage<PerimeterDraft[]>(STORAGE_KEYS.perimeters),
          getJsonStorage<Baja[]>(STORAGE_KEYS.bajas),
          getJsonStorage<ResolvedAlert[]>(STORAGE_KEYS.resolvedAlerts),
        ]);
        const storedDeletedAnimals = await getJsonStorage<string[]>(STORAGE_KEYS.deletedAnimals);

        if (!active) return;

        if (storedSession) setSession(storedSession);
        if (storedAlerts?.length) setAlerts(storedAlerts);
        if (storedPerimeters?.length) setPerimeters(storedPerimeters);
        if (storedBajas?.length) setBajas(storedBajas);
        if (storedResolved?.length) setResolvedAlerts(storedResolved);
        if (storedDeletedAnimals?.length) {
          deletedAnimalIdsRef.current = storedDeletedAnimals;
          setDeletedAnimalIds(storedDeletedAnimals);
        }
        if (storedAnimals?.length) {
          const nextAnimals = storedAnimals.filter((animal) => !storedDeletedAnimals?.includes(animal.id));
          setAnimals(nextAnimals);
        }

        await refreshData();
      } finally {
        if (active) setHydrating(false);
      }
    }

    void hydrate();

    return () => {
      active = false;
    };
  }, [refreshData]);

  useEffect(() => {
    setAlerts((prev) => {
      if (animals.length === 0) {
        const hasEmpty = prev.some((item) => item.type === 'sin_animales');
        if (hasEmpty) return prev;
        const next = [buildNoAnimalsAlert(), ...prev];
        void setJsonStorage(STORAGE_KEYS.alerts, next);
        return next;
      }

      const next = prev.filter((item) => item.type !== 'sin_animales');
      if (next.length === prev.length) return prev;
      void setJsonStorage(STORAGE_KEYS.alerts, next);
      return next;
    });
  }, [animals.length]);

  const login = useCallback(async (payload: LoginPayload) => {
    const nextSession: AuthSession = {
      email: payload.email.trim().toLowerCase(),
      fullName: payload.email.split('@')[0] || 'Usuario',
      rememberMe: payload.rememberMe,
    };
    setSession(nextSession);
    if (payload.rememberMe) {
      await setJsonStorage(STORAGE_KEYS.session, nextSession);
    } else {
      await removeStorage(STORAGE_KEYS.session);
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const nextSession: AuthSession = {
      email: payload.email.trim().toLowerCase(),
      fullName: payload.fullName.trim(),
      rememberMe: true,
    };
    setSession(nextSession);
    await setJsonStorage(STORAGE_KEYS.session, nextSession);
  }, []);

  const logout = useCallback(async () => {
    setSession(null);
    await removeStorage(STORAGE_KEYS.session);
  }, []);

  const updateProfile = useCallback(async (profile: Partial<AuthSession>) => {
    setSession((prev) => {
      if (!prev) return null;
      const next = { ...prev, ...profile };
      void setJsonStorage(STORAGE_KEYS.session, next);
      return next;
    });
  }, []);

  const addAnimal = useCallback(async (animal: Animal) => {
    const response = await apiPost<{ animal: Animal }>('/animales', {
      nombre: animal.nombre,
      caravana: animal.caravana,
      categoria: animal.categoria,
      raza: animal.raza,
      peso_kg: animal.pesoKg,
      dispositivo_id: animal.dispositivoId,
    });

    setAnimals((prev) => {
      const next = [response.animal, ...prev.filter((item) => item.id !== response.animal.id)];
      void setJsonStorage(STORAGE_KEYS.animals, next);
      return next;
    });
  }, []);

  const updateAnimal = useCallback(async (id: string, patch: Partial<Animal>) => {
    const response = await apiPatch<{ animal: Animal }>(`/animales/${id}`, {
      nombre: patch.nombre,
      caravana: patch.caravana,
      categoria: patch.categoria,
      raza: patch.raza,
      lote: patch.lote,
      peso_kg: patch.pesoKg,
      dispositivo_id: patch.dispositivoId,
    }).catch(() => {
      const currentAnimal = animals.find((item) => item.id === id);
      return {
        animal: {
          ...currentAnimal,
          ...patch,
        } as Animal,
      };
    });

    setAnimals((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, ...response.animal } : item));
      void setJsonStorage(STORAGE_KEYS.animals, next);
      return next;
    });
  }, [animals]);

  const deleteAnimal = useCallback(async (id: string, bajaDetails?: Omit<Baja, 'id' | 'animalId' | 'nombre' | 'caravana' | 'raza' | 'categoria' | 'lote' | 'collarId'>) => {
    const animalToDelete = animals.find((item) => item.id === id);
    if (!animalToDelete) {
      throw new Error('Animal no encontrado');
    }

    const newBaja: Baja | null = bajaDetails
      ? {
          id: `baja-${Date.now()}`,
          animalId: animalToDelete.id,
          nombre: animalToDelete.nombre,
          caravana: animalToDelete.caravana,
          raza: animalToDelete.raza,
          categoria: animalToDelete.categoria,
          lote: animalToDelete.lote,
          collarId: animalToDelete.sensorLoRaId,
          ...bajaDetails,
        }
      : null;

    setAnimals((prev) => {
      const next = prev.filter((item) => item.id !== id);
      void setJsonStorage(STORAGE_KEYS.animals, next);
      return next;
    });

    setDeletedAnimalIds((prev) => {
      const next = prev.includes(id) ? prev : [id, ...prev];
      deletedAnimalIdsRef.current = next;
      void setJsonStorage(STORAGE_KEYS.deletedAnimals, next);
      return next;
    });

    if (newBaja) {
      setBajas((prev) => {
        const next = [newBaja, ...prev];
        void setJsonStorage(STORAGE_KEYS.bajas, next);
        return next;
      });
    }

    await apiDelete(`/animales/${id}`).catch(() => null);
  }, [animals]);

  const addPerimeter = useCallback(async (perimeter: PerimeterDraft) => {
    await apiPost('/potreros', {
      nombre: perimeter.name,
      descripcion: perimeter.lotType,
      vertices: perimeter.vertices.map((point) => ({ lat: point.y, lng: point.x })),
    });

    setPerimeters((prev) => {
      const next = [perimeter, ...prev];
      void setJsonStorage(STORAGE_KEYS.perimeters, next);
      return next;
    });
  }, []);

  const markAllAlertsRead = useCallback(async () => {
    await Promise.all(alerts.filter((alert) => !alert.read).map((alert) => apiPatch(`/alertas/${alert.id}/reconocer`, {})));
    setAlerts((prev) => {
      const next = prev.map((alert) => ({ ...alert, read: true }));
      void setJsonStorage(STORAGE_KEYS.alerts, next);
      return next;
    });
  }, [alerts]);

  const markAlertRead = useCallback(async (id: string) => {
    await apiPatch(`/alertas/${id}/reconocer`, {});
    setAlerts((prev) => {
      const next = prev.map((alert) => (alert.id === id ? { ...alert, read: true } : alert));
      void setJsonStorage(STORAGE_KEYS.alerts, next);
      return next;
    });
  }, []);

  const resolveAlert = useCallback(async (id: string, details: { motivo: string; notas?: string; operador?: string }) => {
    const alertToResolve = alerts.find((a) => a.id === id);
    if (!alertToResolve) return;

    await apiPatch(`/alertas/${id}/reconocer`, {}).catch(() => {});

    setAlerts((prev) => {
      const next = prev.filter((a) => a.id !== id);
      void setJsonStorage(STORAGE_KEYS.alerts, next);
      return next;
    });

    setResolvedAlerts((prev) => {
      const now = new Date();
      const dateStr = now.toISOString().split('T')[0];
      const timeStr = now.toTimeString().split(' ')[0].slice(0, 5);
      const nextResolved: ResolvedAlert = {
        id: alertToResolve.id,
        type: alertToResolve.type,
        title: alertToResolve.title,
        animalId: alertToResolve.animalId,
        message: alertToResolve.message,
        timestamp: alertToResolve.timestamp,
        resolvedAt: `${dateStr} ${timeStr}`,
        motivoResolucion: details.motivo,
        notasResolucion: details.notas,
        firmadoPor: details.operador || 'Gregorio Videla',
      };
      const next = [nextResolved, ...prev];
      void setJsonStorage(STORAGE_KEYS.resolvedAlerts, next);
      return next;
    });
  }, [alerts]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrating,
      session,
      animals,
      alerts,
      perimeters,
      bajas,
      resolvedAlerts,
      login,
      register,
      logout,
      addAnimal,
      updateAnimal,
      deleteAnimal,
      addPerimeter,
      refreshData,
      markAllAlertsRead,
      markAlertRead,
      resolveAlert,
      updateProfile,
    }),
    [addAnimal, addPerimeter, alerts, animals, bajas, deleteAnimal, hydrating, login, logout, markAlertRead, markAllAlertsRead, perimeters, refreshData, register, resolvedAlerts, resolveAlert, session, updateAnimal, updateProfile],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used inside AppProvider');
  return ctx;
}
