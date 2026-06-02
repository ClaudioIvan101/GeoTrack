import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import type { Animal } from '@/features/rodeo/types/animal.types';
import { MOCK_ANIMALES } from '@/mocks/estancia.mock';
import type {
  AppAlert,
  AuthSession,
  LoginPayload,
  RegisterPayload,
  PerimeterDraft,
} from '@/types/app.types';
import { getJsonStorage, removeStorage, setJsonStorage } from '@/lib/storage';
import { apiGet } from '@/api/client';

const STORAGE_KEYS = {
  session: 'yalerta/session',
  animals: 'yalerta/animals',
  alerts: 'yalerta/alerts',
  perimeters: 'yalerta/perimeters',
} as const;

type AppContextValue = {
  hydrating: boolean;
  session: AuthSession | null;
  animals: Animal[];
  alerts: AppAlert[];
  perimeters: PerimeterDraft[];
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  addAnimal: (animal: Animal) => Promise<void>;
  updateAnimal: (id: string, patch: Partial<Animal>) => Promise<void>;
  deleteAnimal: (id: string) => Promise<void>;
  addPerimeter: (perimeter: PerimeterDraft) => Promise<void>;
  markAllAlertsRead: () => Promise<void>;
  markAlertRead: (id: string) => Promise<void>;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

const DEFAULT_ALERTS: AppAlert[] = [
  {
    id: 'alert-1',
    type: 'perimetro',
    title: "Toro 07 - Don Angel",
    animalId: 'SF-323',
    message: 'Animal fuera del perimetro asignado.',
    timestamp: 'Hace 15 min',
    read: false,
  },
  {
    id: 'alert-2',
    type: 'bateria',
    title: 'Toro Hereford',
    animalId: 'SF-009',
    message: 'Bateria critica: 12% restante.',
    timestamp: 'Hace 1 hora',
    read: false,
  },
  {
    id: 'alert-3',
    type: 'veterinaria',
    title: 'Vacunacion aftosa',
    animalId: 'HACIENDA',
    message: 'Recordatorio programado para esta semana.',
    timestamp: 'En 2 dias',
    read: true,
  },
  {
    id: 'alert-4',
    type: 'temperatura',
    title: 'Vaca Lucero',
    animalId: 'SF-022',
    message: 'Temperatura corporal por encima del umbral.',
    timestamp: 'Hace 40 min',
    read: false,
  },
  {
    id: 'alert-5',
    type: 'offline',
    title: 'Sensor LORA-004',
    animalId: 'SF-081',
    message: 'Sin senal LoRaWAN desde hace 4 horas.',
    timestamp: 'Hace 4 horas',
    read: true,
  },
  {
    id: 'alert-6',
    type: 'inactividad',
    title: 'Novillo 142',
    animalId: 'SF-114',
    message: 'Inactividad fuera del patron esperado.',
    timestamp: 'Hace 55 min',
    read: false,
  },
];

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
  const [alerts, setAlerts] = useState<AppAlert[]>(DEFAULT_ALERTS);
  const [perimeters, setPerimeters] = useState<PerimeterDraft[]>([]);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const [storedSession, storedAnimals, storedAlerts, storedPerimeters] = await Promise.all([
          getJsonStorage<AuthSession>(STORAGE_KEYS.session),
          getJsonStorage<Animal[]>(STORAGE_KEYS.animals),
          getJsonStorage<AppAlert[]>(STORAGE_KEYS.alerts),
          getJsonStorage<PerimeterDraft[]>(STORAGE_KEYS.perimeters),
        ]);

        if (!active) return;

        if (storedSession) setSession(storedSession);
        if (storedAnimals?.length) setAnimals(storedAnimals);
        if (storedAlerts?.length) setAlerts(storedAlerts);
        if (storedPerimeters?.length) setPerimeters(storedPerimeters);

        const apiAnimals = await apiGet<{ animales: Animal[] }>('/rodeo/animales').catch(() => null);
        if (active && apiAnimals?.animales?.length) {
          setAnimals(apiAnimals.animales);
          await setJsonStorage(STORAGE_KEYS.animals, apiAnimals.animales);
        }
      } finally {
        if (active) setHydrating(false);
      }
    }

    void hydrate();

    return () => {
      active = false;
    };
  }, []);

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

  const addAnimal = useCallback(async (animal: Animal) => {
    setAnimals((prev) => {
      const next = [animal, ...prev];
      void setJsonStorage(STORAGE_KEYS.animals, next);
      return next;
    });
  }, []);

  const updateAnimal = useCallback(async (id: string, patch: Partial<Animal>) => {
    setAnimals((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, ...patch } : item));
      void setJsonStorage(STORAGE_KEYS.animals, next);
      return next;
    });
  }, []);

  const deleteAnimal = useCallback(async (id: string) => {
    setAnimals((prev) => {
      const next = prev.filter((item) => item.id !== id);
      void setJsonStorage(STORAGE_KEYS.animals, next);
      return next;
    });
  }, []);

  const addPerimeter = useCallback(async (perimeter: PerimeterDraft) => {
    setPerimeters((prev) => {
      const next = [perimeter, ...prev];
      void setJsonStorage(STORAGE_KEYS.perimeters, next);
      return next;
    });
  }, []);

  const markAllAlertsRead = useCallback(async () => {
    setAlerts((prev) => {
      const next = prev.map((alert) => ({ ...alert, read: true }));
      void setJsonStorage(STORAGE_KEYS.alerts, next);
      return next;
    });
  }, []);

  const markAlertRead = useCallback(async (id: string) => {
    setAlerts((prev) => {
      const next = prev.map((alert) => (alert.id === id ? { ...alert, read: true } : alert));
      void setJsonStorage(STORAGE_KEYS.alerts, next);
      return next;
    });
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrating,
      session,
      animals,
      alerts,
      perimeters,
      login,
      register,
      logout,
      addAnimal,
      updateAnimal,
      deleteAnimal,
      addPerimeter,
      markAllAlertsRead,
      markAlertRead,
    }),
    [addAnimal, addPerimeter, alerts, animals, deleteAnimal, hydrating, login, logout, markAlertRead, markAllAlertsRead, perimeters, register, session, updateAnimal],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used inside AppProvider');
  return ctx;
}
