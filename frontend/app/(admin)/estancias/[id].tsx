import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  AdminBadge,
  AdminCard,
  AdminHeader,
  AdminPage,
  AdminPrimaryButton,
  Field,
  SectionHeader,
  adminTheme,
  toneForStatus,
} from '@/components/admin/AdminUI';
import { colors, radius, spacing } from '@/constants/colors';
import {
  assignAccountToEstancia,
  statusLabel,
  updateEstancia,
  useAdminAccounts,
  useAdminEstancia,
  type EstanciaStatus,
} from '@/features/admin-real';
import { useAppState } from '@/state/AppContext';

export default function EstanciaDetalleScreen() {
  const router = useRouter();
  const { session } = useAppState();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tenantId = session?.tenantId;
  const estanciaState = useAdminEstancia(id, tenantId);
  const accountsState = useAdminAccounts(tenantId);
  const estancia = estanciaState.data;
  const duenos = accountsState.data.filter((account) => account.role === 'dueno');
  const linkedAccounts = useMemo(() => accountsState.data.filter((account) => estancia?.id && account.estanciaIds.includes(estancia.id)), [accountsState.data, estancia?.id]);
  const [name, setName] = useState('');
  const [province, setProvince] = useState('');
  const [locality, setLocality] = useState('');
  const [hectares, setHectares] = useState('');
  const [status, setStatus] = useState<EstanciaStatus>('activa');
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!estancia) return;
    setName(estancia.nombre);
    setProvince(estancia.provincia);
    setLocality(estancia.localidad);
    setHectares(String(estancia.hectareas));
    setStatus(estancia.estado);
    setOwnerId(estancia.ownerAccountId ?? null);
  }, [estancia]);

  async function save() {
    if (!tenantId || !id) return;
    setSaving(true);
    try {
      await updateEstancia(id, {
        tenantId,
        nombre: name,
        provincia: province,
        localidad: locality,
        hectareas: Number(hectares) || 0,
        estado: status,
        ownerAccountId: ownerId,
      });
      await Promise.all([estanciaState.reload(), accountsState.reload()]);
      Alert.alert('Estancia actualizada', 'Los cambios quedaron guardados en Supabase.');
    } catch (err) {
      Alert.alert('No se pudo guardar', err instanceof Error ? err.message : 'Revisa Supabase.');
    } finally {
      setSaving(false);
    }
  }

  async function chooseOwner(accountId: string) {
    if (!tenantId || !estancia) return;
    setOwnerId(accountId);
    setSelectorOpen(false);
    try {
      await assignAccountToEstancia(tenantId, accountId, estancia.id, 'dueno');
      await Promise.all([estanciaState.reload(), accountsState.reload()]);
    } catch (err) {
      Alert.alert('No se pudo asignar dueño', err instanceof Error ? err.message : 'Revisa Supabase.');
    }
  }

  if (estanciaState.loading && !estancia) {
    return (
      <AdminPage>
        <AdminHeader title="Detalle estancia" subtitle="Cargando datos reales" onBack={() => router.back()} />
        <View style={styles.loadingPage}><ActivityIndicator color={colors.primary} /></View>
      </AdminPage>
    );
  }

  if (!estancia) {
    return (
      <AdminPage>
        <AdminHeader title="Detalle estancia" subtitle="Sin datos" onBack={() => router.back()} />
        <View style={styles.loadingPage}><Text style={styles.errorText}>{estanciaState.error || 'Estancia no encontrada.'}</Text></View>
      </AdminPage>
    );
  }

  return (
    <AdminPage>
      <AdminHeader title="Detalle estancia" subtitle={name} onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AdminCard style={styles.hero}>
          <View style={styles.heroIcon}>
            <MaterialCommunityIcons name="barn" size={28} color={colors.primary} />
          </View>
          <View style={styles.heroBody}>
            <Text style={styles.heroTitle}>{name}</Text>
            <Text style={styles.heroSub}>{locality}, {province} · Dueño: {estancia.ownerName ?? 'Sin asignar'}</Text>
          </View>
          <AdminBadge label={statusLabel(status)} tone={toneForStatus(status)} />
        </AdminCard>

        <View style={styles.metricRow}>
          <MiniMetric icon="cow" value={estancia.animalesCount} label="Animales" />
          <MiniMetric icon="vector-polygon" value={estancia.potrerosCount} label="Potreros" />
          <MiniMetric icon="ruler-square" value={hectares || 0} label="Has" />
        </View>

        <SectionHeader icon="clipboard-text-outline" title="Datos basicos" />
        <AdminCard>
          <Field label="Nombre" icon="barn" value={name} onChangeText={setName} />
          <Field label="Provincia" icon="map-marker-outline" value={province} onChangeText={setProvince} />
          <Field label="Localidad" icon="map-marker-radius-outline" value={locality} onChangeText={setLocality} />
          <Field label="Hectareas" icon="ruler-square" value={hectares} onChangeText={setHectares} keyboardType="numeric" />

          <Text style={styles.groupLabel}>Estado</Text>
          <View style={styles.segmentRow}>
            <Segment label="Activa" selected={status === 'activa'} onPress={() => setStatus('activa')} />
            <Segment label="Pendiente" selected={status === 'pendiente_configuracion'} onPress={() => setStatus('pendiente_configuracion')} />
            <Segment label="Suspendida" selected={status === 'inactiva'} onPress={() => setStatus('inactiva')} />
          </View>
        </AdminCard>

        <SectionHeader
          icon="account-tie-outline"
          title="Dueño"
          action={
            <Pressable style={styles.linkButton} onPress={() => setSelectorOpen(true)}>
              <MaterialCommunityIcons name="swap-horizontal" size={16} color={colors.primary} />
              <Text style={styles.linkButtonText}>Cambiar</Text>
            </Pressable>
          }
        />
        <AdminCard>
          <View style={styles.ownerRow}>
            <MaterialCommunityIcons name="account-outline" size={20} color={colors.primary} />
            <View style={styles.ownerBody}>
              <Text style={styles.ownerName}>{duenos.find((item) => item.id === ownerId)?.nombre ?? estancia.ownerName ?? 'Sin dueño'}</Text>
              <Text style={styles.ownerMeta}>Cuenta principal del establecimiento</Text>
            </View>
          </View>
        </AdminCard>

        <SectionHeader icon="map-marker-radius-outline" title="Perimetro" />
        <Pressable style={[styles.perimeterCard, !estancia.perimetroBloqueado && styles.perimeterWarning]} onPress={() => router.push(`/(admin)/estancias/${estancia.id}/perimetro` as any)}>
          <MaterialCommunityIcons name={estancia.perimetroBloqueado ? 'map-marker-check-outline' : 'map-marker-alert-outline'} size={22} color={estancia.perimetroBloqueado ? colors.success : colors.warning} />
          <View style={styles.perimeterBody}>
            <Text style={[styles.perimeterTitle, !estancia.perimetroBloqueado && styles.perimeterTitleWarning]}>
              {estancia.perimetroBloqueado ? 'Perimetro trazado' : 'Perimetro pendiente'}
            </Text>
            <Text style={styles.perimeterText}>Limite fijo del establecimiento. El dueño no puede editarlo.</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={22} color={adminTheme.sub} />
        </Pressable>

        <SectionHeader icon="account-group-outline" title="Cuentas asociadas" />
        <AdminCard>
          {linkedAccounts.length === 0 ? <Text style={styles.emptyText}>Sin cuentas vinculadas.</Text> : linkedAccounts.map((account) => (
            <View key={account.id} style={styles.accountRow}>
              <MaterialCommunityIcons name={account.role === 'superadmin' ? 'shield-crown-outline' : 'account-outline'} size={18} color={colors.primary} />
              <View style={styles.accountBody}>
                <Text style={styles.accountName}>{account.nombre}</Text>
                <Text style={styles.accountEmail}>{account.email}</Text>
              </View>
              <AdminBadge label={statusLabel(account.estado)} tone={toneForStatus(account.estado)} />
            </View>
          ))}
        </AdminCard>

        <View style={styles.actions}>
          <AdminPrimaryButton icon="content-save-outline" label={saving ? 'Guardando...' : 'Guardar cambios'} onPress={save} />
        </View>
      </ScrollView>

      <Modal visible={selectorOpen} animationType="slide" transparent onRequestClose={() => setSelectorOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cambiar dueño</Text>
              <Pressable onPress={() => setSelectorOpen(false)}>
                <MaterialCommunityIcons name="close" size={22} color={adminTheme.sub} />
              </Pressable>
            </View>
            {duenos.map((account) => (
              <Pressable key={account.id} style={styles.selectorRow} onPress={() => void chooseOwner(account.id)}>
                <MaterialCommunityIcons name="account-outline" size={18} color={colors.primary} />
                <View style={styles.accountBody}>
                  <Text style={styles.accountName}>{account.nombre}</Text>
                  <Text style={styles.accountEmail}>{account.email}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </AdminPage>
  );
}

function MiniMetric({ icon, value, label }: { icon: React.ComponentProps<typeof MaterialCommunityIcons>['name']; value: number | string; label: string }) {
  return (
    <View style={styles.miniMetric}>
      <MaterialCommunityIcons name={icon} size={18} color={colors.primary} />
      <Text style={styles.miniValue}>{value}</Text>
      <Text style={styles.miniLabel}>{label}</Text>
    </View>
  );
}

function Segment({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.segment, selected && styles.segmentActive]} onPress={onPress}>
      <Text style={[styles.segmentText, selected && styles.segmentTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  loadingPage: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: spacing.lg },
  errorText: { color: colors.alert, fontSize: 13, fontWeight: '800', textAlign: 'center' },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  hero: { alignItems: 'center', flexDirection: 'row', gap: spacing.md },
  heroIcon: { alignItems: 'center', backgroundColor: adminTheme.primarySoft, borderRadius: radius.lg, height: 58, justifyContent: 'center', width: 58 },
  heroBody: { flex: 1 },
  heroTitle: { color: adminTheme.ink, fontSize: 18, fontWeight: '900' },
  heroSub: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', marginTop: 3 },
  metricRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  miniMetric: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.lg, borderWidth: 1, flex: 1, padding: spacing.md },
  miniValue: { color: adminTheme.ink, fontSize: 16, fontWeight: '900', marginTop: 4 },
  miniLabel: { color: adminTheme.sub, fontSize: 10, fontWeight: '900', marginTop: 2, textTransform: 'uppercase' },
  groupLabel: { color: adminTheme.sub, fontSize: 11, fontWeight: '900', marginBottom: spacing.xs, textTransform: 'uppercase' },
  segmentRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  segment: { alignItems: 'center', backgroundColor: '#F7F1E8', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, flexGrow: 1, minHeight: 42, justifyContent: 'center', paddingHorizontal: spacing.md },
  segmentActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  segmentText: { color: adminTheme.sub, fontSize: 12, fontWeight: '900' },
  segmentTextActive: { color: '#FFFFFF' },
  linkButton: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  linkButtonText: { color: colors.primary, fontSize: 12, fontWeight: '900' },
  ownerRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  ownerBody: { flex: 1 },
  ownerName: { color: adminTheme.ink, fontSize: 14, fontWeight: '900' },
  ownerMeta: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', marginTop: 2 },
  perimeterCard: { alignItems: 'center', backgroundColor: colors.successSoft, borderColor: 'rgba(22, 101, 52, 0.14)', borderRadius: radius.lg, borderWidth: 1, flexDirection: 'row', gap: spacing.sm, padding: spacing.md },
  perimeterWarning: { backgroundColor: colors.warningSoft, borderColor: colors.warningBorder },
  perimeterBody: { flex: 1 },
  perimeterTitle: { color: colors.success, fontSize: 14, fontWeight: '900' },
  perimeterTitleWarning: { color: colors.warning },
  perimeterText: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', marginTop: 2 },
  accountRow: { alignItems: 'center', borderBottomColor: adminTheme.line, borderBottomWidth: 1, flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.sm },
  accountBody: { flex: 1 },
  accountName: { color: adminTheme.ink, fontSize: 13, fontWeight: '900' },
  accountEmail: { color: adminTheme.sub, fontSize: 11, fontWeight: '700', marginTop: 2 },
  emptyText: { color: adminTheme.sub, fontSize: 13, fontWeight: '800' },
  actions: { marginTop: spacing.lg },
  modalOverlay: { backgroundColor: 'rgba(16,22,18,0.35)', flex: 1, justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#FBF8F1', borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: spacing.lg },
  modalHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md },
  modalTitle: { color: adminTheme.ink, fontSize: 18, fontWeight: '900' },
  selectorRow: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm, padding: spacing.md },
});
