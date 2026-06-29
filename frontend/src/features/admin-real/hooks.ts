import { useCallback, useEffect, useState } from 'react';

import {
  DEFAULT_TENANT_ID,
  getAccount,
  getDashboardSummary,
  getEstancia,
  listAccounts,
  listEstancias,
} from './adminReal.service';
import type { AdminAccount, AdminEstanciaSummary, TenantSummary } from './types';

type AsyncState<T> = {
  data: T;
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
};

function messageFromError(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function useAdminAccounts(tenantId = DEFAULT_TENANT_ID): AsyncState<AdminAccount[]> {
  const [data, setData] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await listAccounts(tenantId));
    } catch (err) {
      setError(messageFromError(err, 'No se pudieron cargar las cuentas.'));
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload };
}

export function useAdminAccount(id?: string, tenantId = DEFAULT_TENANT_ID): AsyncState<AdminAccount | null> {
  const [data, setData] = useState<AdminAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      setData(await getAccount(id, tenantId));
    } catch (err) {
      setError(messageFromError(err, 'No se pudo cargar la cuenta.'));
    } finally {
      setLoading(false);
    }
  }, [id, tenantId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload };
}

export function useAdminEstancias(tenantId = DEFAULT_TENANT_ID): AsyncState<AdminEstanciaSummary[]> {
  const [data, setData] = useState<AdminEstanciaSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await listEstancias(tenantId));
    } catch (err) {
      setError(messageFromError(err, 'No se pudieron cargar las estancias.'));
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload };
}

export function useAdminEstancia(id?: string, tenantId = DEFAULT_TENANT_ID): AsyncState<AdminEstanciaSummary | null> {
  const [data, setData] = useState<AdminEstanciaSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      setData(await getEstancia(id, tenantId));
    } catch (err) {
      setError(messageFromError(err, 'No se pudo cargar la estancia.'));
    } finally {
      setLoading(false);
    }
  }, [id, tenantId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload };
}

export function useAdminDashboard(tenantId = DEFAULT_TENANT_ID): AsyncState<TenantSummary | null> {
  const [data, setData] = useState<TenantSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await getDashboardSummary(tenantId));
    } catch (err) {
      setError(messageFromError(err, 'No se pudo cargar el dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload };
}
