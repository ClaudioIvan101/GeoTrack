import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { AdminBadge, AdminCard, AdminHeader, AdminPage, AdminScroll, SectionHeader, adminTheme, toneForStatus } from '@/components/admin/AdminUI';
import { colors, radius, spacing } from '@/constants/colors';
import { statusLabel, useAdminEstancias } from '@/features/admin-real';
import { useAppState } from '@/state/AppContext';

export default function TrazarPotreroScreen() {
  const router = useRouter();
  const { session } = useAppState();
  const estancias = useAdminEstancias(session?.tenantId);

  return (
    <AdminPage>
      <AdminHeader title="Mapa de estancia" subtitle="Elegir campo real para editar perimetro y potreros" onBack={() => router.back()} />

      <AdminScroll>
        <AdminCard style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <MaterialCommunityIcons name="vector-polygon" size={24} color={colors.primary} />
          </View>
          <View style={styles.infoBody}>
            <Text style={styles.infoTitle}>Editor por estancia</Text>
            <Text style={styles.infoText}>El perimetro principal queda bloqueado para el dueño. Los potreros se dibujan como lotes internos.</Text>
          </View>
        </AdminCard>

        <SectionHeader icon="barn" title="Estancias disponibles" />
        {estancias.loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.loadingText}>Cargando estancias...</Text>
          </View>
        ) : null}
        {estancias.error ? <Text style={styles.errorText}>{estancias.error}</Text> : null}
        {estancias.data.map((estancia) => (
          <Pressable
            key={estancia.id}
            style={styles.row}
            onPress={() => router.push(`/(admin)/estancias/${estancia.id}/perimetro` as any)}
          >
            <View style={styles.rowIcon}>
              <MaterialCommunityIcons name="barn" size={21} color={colors.primary} />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>{estancia.nombre}</Text>
              <Text style={styles.rowText}>{estancia.localidad}, {estancia.provincia} · {estancia.potrerosCount} potreros</Text>
            </View>
            <AdminBadge label={statusLabel(estancia.estado)} tone={toneForStatus(estancia.estado)} />
          </Pressable>
        ))}
      </AdminScroll>
    </AdminPage>
  );
}

const styles = StyleSheet.create({
  infoCard: { flexDirection: 'row', gap: spacing.md },
  infoIcon: { alignItems: 'center', backgroundColor: adminTheme.primarySoft, borderRadius: radius.md, height: 48, justifyContent: 'center', width: 48 },
  infoBody: { flex: 1 },
  infoTitle: { color: adminTheme.ink, fontSize: 16, fontWeight: '900' },
  infoText: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', lineHeight: 18, marginTop: 4 },
  loading: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm, padding: spacing.md },
  loadingText: { color: adminTheme.sub, fontSize: 13, fontWeight: '800' },
  errorText: { color: colors.alert, fontSize: 13, fontWeight: '800', marginBottom: spacing.sm },
  row: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.lg, borderWidth: 1, flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm, padding: spacing.md },
  rowIcon: { alignItems: 'center', backgroundColor: adminTheme.primarySoft, borderRadius: radius.md, height: 44, justifyContent: 'center', width: 44 },
  rowBody: { flex: 1 },
  rowTitle: { color: adminTheme.ink, fontSize: 14, fontWeight: '900' },
  rowText: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', marginTop: 3 },
});
