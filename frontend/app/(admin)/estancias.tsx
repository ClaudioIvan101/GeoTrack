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
import { statusLabel, useAdminEstancias } from '@/features/admin-real';
import { useAppState } from '@/state/AppContext';

type Filter = 'todas' | 'activa' | 'pendiente_configuracion' | 'inactiva' | 'sin_perimetro';

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: 'todas', label: 'Todas' },
  { value: 'activa', label: 'Activas' },
  { value: 'pendiente_configuracion', label: 'Pendientes' },
  { value: 'sin_perimetro', label: 'Sin perimetro' },
  { value: 'inactiva', label: 'Suspendidas' },
];

export default function EstanciasScreen() {
  const router = useRouter();
  const { session } = useAppState();
  const { data, loading, error, reload } = useAdminEstancias(session?.tenantId);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('todas');

  const estancias = useMemo(() => {
    const text = query.trim().toLowerCase();
    return data.filter((estancia) => {
      const matchesFilter = filter === 'todas' || estancia.estado === filter || (filter === 'sin_perimetro' && !estancia.perimetroBloqueado);
      const matchesQuery = !text || estancia.nombre.toLowerCase().includes(text) || estancia.localidad.toLowerCase().includes(text) || estancia.provincia.toLowerCase().includes(text);
      return matchesFilter && matchesQuery;
    });
  }, [data, filter, query]);

  return (
    <AdminPage>
      <AdminHeader
        title="Estancias"
        subtitle={`${data.length} campos reales`}
        onBack={() => router.back()}
        action={{ icon: 'plus', onPress: () => router.push('/(admin)/estancias/nueva' as any) }}
      />

      <AdminScroll>
        <AdminSearch value={query} onChangeText={setQuery} placeholder="Buscar estancia, ubicacion o provincia" />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {FILTERS.map((item) => (
            <AdminChip key={item.value} value={item.value} label={item.label} selected={filter === item.value} onPress={setFilter} />
          ))}
        </ScrollView>

        <SectionHeader icon="barn" title={`${estancias.length} estancias`} />

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.loadingText}>Cargando estancias...</Text>
          </View>
        ) : null}

        {error ? (
          <Pressable style={styles.errorCard} onPress={() => void reload()}>
            <MaterialCommunityIcons name="alert-circle-outline" size={20} color={colors.alert} />
            <Text style={styles.errorText}>{error}</Text>
          </Pressable>
        ) : null}

        {!loading && estancias.length === 0 ? (
          <EmptyState icon="map-search-outline" title="Sin estancias" text="No hay campos que coincidan con el filtro actual." />
        ) : (
          estancias.map((estancia) => (
            <Pressable key={estancia.id} style={styles.card} onPress={() => router.push(`/(admin)/estancias/${estancia.id}` as any)}>
              <View style={styles.cardHeader}>
                <View style={styles.iconBox}>
                  <MaterialCommunityIcons name="barn" size={23} color={colors.primary} />
                </View>
                <View style={styles.headerBody}>
                  <Text style={styles.name}>{estancia.nombre}</Text>
                  <Text style={styles.place}>{estancia.localidad}, {estancia.provincia}</Text>
                </View>
                <AdminBadge label={statusLabel(estancia.estado)} tone={toneForStatus(estancia.estado)} />
              </View>

              <View style={styles.ownerRow}>
                <MaterialCommunityIcons name="account-outline" size={16} color={adminTheme.sub} />
                <Text style={styles.ownerText}>Dueno: {estancia.ownerName ?? 'Sin asignar'}</Text>
              </View>

              <View style={styles.statRow}>
                <Stat value={estancia.animalesCount} label="Animales" />
                <Stat value={estancia.potrerosCount} label="Potreros" />
                <Stat value={estancia.hectareas} label="Has" />
              </View>

              <View style={[styles.perimeter, !estancia.perimetroBloqueado && styles.perimeterWarning]}>
                <MaterialCommunityIcons
                  name={estancia.perimetroBloqueado ? 'map-marker-check-outline' : 'map-marker-alert-outline'}
                  size={16}
                  color={estancia.perimetroBloqueado ? colors.success : colors.warning}
                />
                <Text style={[styles.perimeterText, !estancia.perimetroBloqueado && styles.perimeterTextWarning]}>
                  {estancia.perimetroBloqueado ? 'Perimetro trazado' : 'Perimetro pendiente'}
                </Text>
                <MaterialCommunityIcons name="chevron-right" size={18} color={adminTheme.sub} />
              </View>
            </Pressable>
          ))
        )}
      </AdminScroll>
    </AdminPage>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { gap: spacing.sm, paddingBottom: spacing.xs },
  loading: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm, padding: spacing.md },
  loadingText: { color: adminTheme.sub, fontSize: 13, fontWeight: '800' },
  errorCard: { alignItems: 'center', backgroundColor: colors.alertSoft, borderColor: colors.alertBorder, borderRadius: radius.md, borderWidth: 1, flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md, padding: spacing.md },
  errorText: { color: colors.alert, flex: 1, fontSize: 13, fontWeight: '800' },
  card: { backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.xl, borderWidth: 1, marginBottom: spacing.md, padding: spacing.md },
  cardHeader: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  iconBox: { alignItems: 'center', backgroundColor: adminTheme.primarySoft, borderRadius: radius.md, height: 48, justifyContent: 'center', width: 48 },
  headerBody: { flex: 1 },
  name: { color: adminTheme.ink, fontSize: 16, fontWeight: '900' },
  place: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', marginTop: 3 },
  ownerRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.xs, marginTop: spacing.md },
  ownerText: { color: adminTheme.sub, fontSize: 12, fontWeight: '800' },
  statRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  stat: { backgroundColor: '#F7F1E8', borderRadius: radius.md, flex: 1, padding: spacing.sm },
  statValue: { color: adminTheme.ink, fontSize: 17, fontWeight: '900' },
  statLabel: { color: adminTheme.sub, fontSize: 10, fontWeight: '900', marginTop: 3, textTransform: 'uppercase' },
  perimeter: { alignItems: 'center', backgroundColor: colors.successSoft, borderColor: 'rgba(22, 101, 52, 0.14)', borderRadius: radius.md, borderWidth: 1, flexDirection: 'row', gap: spacing.xs, marginTop: spacing.md, padding: spacing.sm },
  perimeterWarning: { backgroundColor: colors.warningSoft, borderColor: colors.warningBorder },
  perimeterText: { color: colors.success, flex: 1, fontSize: 12, fontWeight: '900' },
  perimeterTextWarning: { color: colors.warning },
});
