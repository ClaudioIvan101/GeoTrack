import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ComponentProps } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AdminBadge,
  AdminCard,
  AdminHeader,
  AdminMetric,
  AdminPage,
  AdminScroll,
  SectionHeader,
  adminTheme,
  toneForStatus,
} from '@/components/admin/AdminUI';
import { colors, radius, spacing } from '@/constants/colors';
import { statusLabel, useAdminDashboard, useAdminEstancias } from '@/features/admin-real';
import { useAppState } from '@/state/AppContext';

export default function AdminIndex() {
  const router = useRouter();
  const { logout, session } = useAppState();
  const tenantId = session?.tenantId;
  const dashboard = useAdminDashboard(tenantId);
  const estancias = useAdminEstancias(tenantId);
  const summary = dashboard.data;
  const insets = useSafeAreaInsets();

  return (
    <AdminPage>
      <View style={{ paddingTop: 10 }}>
        <AdminHeader
          title="Superadmin"
          subtitle="Control general de GeoTrack"
          action={{ icon: 'account-plus-outline', label: 'Crear', onPress: () => router.push('/(admin)/alta-cliente' as any) }}
        />
      </View>

      <AdminScroll bottom={130 + insets.bottom}>


        {dashboard.loading ? (
          <AdminCard style={styles.loadingCard}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.loadingText}>Cargando metricas reales...</Text>
          </AdminCard>
        ) : null}

        {dashboard.error ? (
          <AdminCard>
            <Text style={styles.errorText}>{dashboard.error}</Text>
          </AdminCard>
        ) : null}

        <View style={styles.metricGrid}>
          <AdminMetric icon="account-group-outline" label="Cuentas" value={summary?.activeAccounts ?? 0} helper={`${summary?.pendingAccounts ?? 0} pendientes`} tone="success" />
          <AdminMetric icon="barn" label="Estancias" value={summary?.activeEstancias ?? 0} helper={`${summary?.estanciasTotal ?? 0} totales`} tone="primary" />
          <AdminMetric icon="vector-polygon" label="Perimetros" value={summary?.configuredPerimeters ?? 0} helper={`${summary?.pendingPerimeters ?? 0} pendientes`} tone={summary?.pendingPerimeters ? 'warning' : 'success'} />
          <AdminMetric icon="shape-polygon-plus" label="Potreros" value={summary?.potrerosTotal ?? 0} helper="internos reales" tone="info" />
        </View>

        <SectionHeader icon="view-dashboard-outline" title="Acciones rapidas" />
        <View style={styles.quickGrid}>
          <QuickAction icon="account-multiple-outline" title="Cuentas" text="Usuarios, roles y accesos" onPress={() => router.push('/(admin)/cuentas' as any)} />
          <QuickAction icon="map-marker-radius-outline" title="Estancias" text="Campos, dueños y estado" onPress={() => router.push('/(admin)/estancias' as any)} />
          <QuickAction icon="account-plus-outline" title="Crear cuenta" text="Cuenta pendiente segura" onPress={() => router.push('/(admin)/alta-cliente' as any)} />
          <QuickAction icon="vector-polygon" title="Perimetro" text="Trazar limite fijo" onPress={() => router.push('/(admin)/trazar-potrero' as any)} />
        </View>

        <SectionHeader icon="server-network" title="Estado del sistema" />
        <AdminCard>
          <StatusRow label="Supabase Auth" value="Online" tone="success" />
          <StatusRow label="Tenant activo" value={tenantId ? 'Configurado' : 'Demo'} tone="neutral" />
          <StatusRow label="Datos admin" value={dashboard.error ? 'Revisar' : 'Online'} tone={dashboard.error ? 'neutral' : 'success'} last />
        </AdminCard>

        <SectionHeader icon="history" title="Estancias recientes" />
        {estancias.data.slice(0, 4).map((estancia) => (
          <Pressable
            key={estancia.id}
            style={styles.estanciaRow}
            onPress={() => router.push(`/(admin)/estancias/${estancia.id}` as any)}
          >
            <View style={styles.estanciaIcon}>
              <MaterialCommunityIcons name="barn" size={21} color={colors.primary} />
            </View>
            <View style={styles.estanciaBody}>
              <Text style={styles.estanciaName}>{estancia.nombre}</Text>
              <Text style={styles.estanciaMeta}>{estancia.localidad}, {estancia.provincia} · {estancia.potrerosCount} potreros</Text>
            </View>
            <AdminBadge label={statusLabel(estancia.estado)} tone={toneForStatus(estancia.estado)} />
          </Pressable>
        ))}
      </AdminScroll>

      <View style={[styles.bottomNav, { paddingBottom: insets.bottom + 6, height: 68 + insets.bottom }]}>
        <NavItem icon="account-group-outline" label="Cuentas" onPress={() => router.push('/(admin)/cuentas' as any)} />
        <NavItem icon="shield-crown-outline" label="Panel" active onPress={() => {}} />
        <NavItem icon="barn" label="Estancias" onPress={() => router.push('/(admin)/estancias' as any)} />
        <NavItem icon="account-circle-outline" label="Perfil" onPress={() => router.push('/(admin)/perfil' as any)} />
      </View>
    </AdminPage>
  );
}

function QuickAction({ icon, title, text, onPress }: { icon: ComponentProps<typeof MaterialCommunityIcons>['name']; title: string; text: string; onPress: () => void }) {
  return (
    <Pressable style={styles.quickCard} onPress={onPress}>
      <View style={styles.quickIcon}>
        <MaterialCommunityIcons name={icon} size={22} color={colors.primary} />
      </View>
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={styles.quickText} numberOfLines={2}>{text}</Text>
    </Pressable>
  );
}

function StatusRow({ label, value, tone, last }: { label: string; value: string; tone: 'success' | 'neutral'; last?: boolean }) {
  return (
    <View style={[styles.statusRow, last && styles.statusRowLast]}>
      <Text style={styles.statusLabel}>{label}</Text>
      <AdminBadge label={value} tone={tone} />
    </View>
  );
}

function NavItem({ icon, label, active, danger, onPress }: { icon: ComponentProps<typeof MaterialCommunityIcons>['name']; label: string; active?: boolean; danger?: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.navItem, active && styles.navItemActive]} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={20} color={danger ? colors.alert : active ? '#FFFFFF' : 'rgba(255,255,255,0.45)'} />
      <Text style={[styles.navLabel, active && styles.navLabelActive, danger && styles.navLabelDanger]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  roleCard: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.xl, borderWidth: 1, flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md, padding: spacing.lg },
  roleIcon: { alignItems: 'center', backgroundColor: adminTheme.primarySoft, borderRadius: radius.md, height: 46, justifyContent: 'center', width: 46 },
  roleText: { flex: 1 },
  roleTitle: { color: adminTheme.ink, fontSize: 17, fontWeight: '900' },
  roleSubtitle: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', marginTop: 3 },
  loadingCard: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  loadingText: { color: adminTheme.sub, fontSize: 13, fontWeight: '800' },
  errorText: { color: colors.alert, fontSize: 13, fontWeight: '800' },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  quickCard: { backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.xl, borderWidth: 1, padding: spacing.md, width: '47.5%' },
  quickIcon: { alignItems: 'center', backgroundColor: adminTheme.primarySoft, borderRadius: radius.md, height: 42, justifyContent: 'center', width: 42, marginBottom: spacing.sm },
  quickTitle: { color: adminTheme.ink, fontSize: 14, fontWeight: '900', marginBottom: 2 },
  quickText: { color: adminTheme.sub, fontSize: 11, fontWeight: '700', lineHeight: 14 },
  statusRow: { alignItems: 'center', borderBottomColor: adminTheme.line, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm },
  statusRowLast: { borderBottomWidth: 0 },
  statusLabel: { color: adminTheme.ink, fontSize: 14, fontWeight: '800' },
  estanciaRow: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.lg, borderWidth: 1, flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm, padding: spacing.md },
  estanciaIcon: { alignItems: 'center', backgroundColor: '#F7F1E8', borderRadius: radius.md, height: 42, justifyContent: 'center', width: 42 },
  estanciaBody: { flex: 1 },
  estanciaName: { color: adminTheme.ink, fontSize: 14, fontWeight: '900' },
  estanciaMeta: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', marginTop: 3 },
  bottomNav: {
    alignItems: 'center',
    backgroundColor: '#3B1E0A',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingTop: 6,
    paddingBottom: 8,
    height: 60,
    borderTopWidth: 1,
    borderTopColor: '#5A3214',
    elevation: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  navItem: { alignItems: 'center', borderRadius: 18, flex: 1, paddingVertical: spacing.sm },
  navItemActive: { },
  navLabel: { color: 'rgba(255,255,255,0.40)', fontSize: 10, fontWeight: '800', marginTop: 4 },
  navLabelActive: { color: '#FFFFFF' },
  navLabelDanger: { color: colors.alert },
});
