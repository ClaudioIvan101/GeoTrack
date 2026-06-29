import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useMemo, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import {
  AdminBadge,
  AdminChip,
  AdminHeader,
  AdminPage,
  AdminScroll,
  AdminSearch,
  EmptyState,
  SectionHeader,
  adminTheme,
  toneForStatus,
} from '@/components/admin/AdminUI';
import { colors, radius, spacing } from '@/constants/colors';
import { statusLabel, useAdminAccounts } from '@/features/admin-real';
import { useAppState } from '@/state/AppContext';

type Filter = 'todas' | 'superadmin' | 'dueno' | 'activo' | 'pendiente' | 'inactivo';

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: 'todas', label: 'Todas' },
  { value: 'activo', label: 'Activas' },
  { value: 'pendiente', label: 'Pendientes' },
  { value: 'inactivo', label: 'Suspendidas' },
  { value: 'dueno', label: 'Dueños' },
  { value: 'superadmin', label: 'Superadmin' },
];

export default function CuentasScreen() {
  const router = useRouter();
  const { session } = useAppState();
  const { data, loading, error, reload } = useAdminAccounts(session?.tenantId);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('todas');

  const accounts = useMemo(() => {
    const text = query.trim().toLowerCase();
    return data.filter((account) => {
      const matchesFilter = filter === 'todas' || account.role === filter || account.estado === filter;
      const matchesQuery = !text || account.nombre.toLowerCase().includes(text) || account.email.toLowerCase().includes(text);
      return matchesFilter && matchesQuery;
    });
  }, [data, filter, query]);

  return (
    <AdminPage>
      <AdminHeader
        title="Cuentas"
        subtitle={`${data.length} usuarios reales`}
        onBack={() => router.back()}
        action={{ icon: 'account-plus-outline', onPress: () => router.push('/(admin)/alta-cliente' as any) }}
      />

      <AdminScroll>
        <AdminSearch value={query} onChangeText={setQuery} placeholder="Buscar nombre o email" />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {FILTERS.map((item) => (
            <AdminChip key={item.value} value={item.value} label={item.label} selected={filter === item.value} onPress={setFilter} />
          ))}
        </ScrollView>

        <SectionHeader icon="account-group-outline" title={`${accounts.length} cuentas`} />

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.loadingText}>Cargando cuentas...</Text>
          </View>
        ) : null}

        {error ? (
          <Pressable style={styles.errorCard} onPress={() => void reload()}>
            <MaterialCommunityIcons name="alert-circle-outline" size={20} color={colors.alert} />
            <Text style={styles.errorText}>{error}</Text>
          </Pressable>
        ) : null}

        {!loading && accounts.length === 0 ? (
          <EmptyState icon="account-search-outline" title="Sin cuentas" text="No hay usuarios que coincidan con el filtro actual." />
        ) : (
          <View style={styles.listContainer}>
            {accounts.map((account, index) => {
              const isLast = index === accounts.length - 1;
              return (
                <Pressable
                  key={account.id}
                  style={[styles.listItem, isLast && styles.lastListItem]}
                  onPress={() => router.push(`/(admin)/cuentas/${account.id}` as any)}
                >
                  <View style={styles.avatar}>
                    <MaterialCommunityIcons
                      name={account.role === 'superadmin' ? 'shield-crown-outline' : 'account-outline'}
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  
                  <View style={styles.headerBody}>
                    <View style={styles.nameRow}>
                      <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">{account.nombre}</Text>
                      <View style={styles.roleTag}>
                        <Text style={styles.roleTagText}>
                          {account.role === 'superadmin' ? 'Superadmin' : 'Dueño'}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.email} numberOfLines={1}>{account.email}</Text>
                    {account.estancias.length > 0 && (
                      <View style={styles.estanciasRow}>
                        <MaterialCommunityIcons name="barn" size={12} color={adminTheme.sub} style={{ marginTop: 1 }} />
                        <Text style={styles.estanciasText} numberOfLines={1}>
                          {account.estancias.map((e) => e.nombre).join(', ')}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.badgeCol}>
                    <AdminBadge label={statusLabel(account.estado)} tone={toneForStatus(account.estado)} />
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </AdminScroll>
    </AdminPage>
  );
}

const styles = StyleSheet.create({
  filters: { gap: spacing.sm, paddingBottom: spacing.xs },
  loading: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm, padding: spacing.md },
  loadingText: { color: adminTheme.sub, fontSize: 13, fontWeight: '800' },
  errorCard: { alignItems: 'center', backgroundColor: colors.alertSoft, borderColor: colors.alertBorder, borderRadius: radius.md, borderWidth: 1, flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md, padding: spacing.md },
  errorText: { color: colors.alert, flex: 1, fontSize: 13, fontWeight: '800' },
  listContainer: {
    backgroundColor: '#FFFFFF',
    borderColor: adminTheme.border,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  listItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: adminTheme.border,
  },
  lastListItem: {
    borderBottomWidth: 0,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: adminTheme.primarySoft,
    borderRadius: radius.md,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  headerBody: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    color: adminTheme.ink,
    fontSize: 16,
    fontWeight: '800',
    flexShrink: 1,
  },
  roleTag: {
    backgroundColor: '#F5F5F7',
    borderRadius: radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  roleTagText: {
    color: adminTheme.sub,
    fontSize: 10,
    fontWeight: '700',
  },
  email: {
    color: adminTheme.sub,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  estanciasRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  estanciasText: {
    color: adminTheme.sub,
    fontSize: 11,
    fontWeight: '600',
  },
  badgeCol: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
