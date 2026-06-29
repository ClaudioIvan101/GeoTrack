import { useEffect, useState } from 'react';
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
  removeAccountFromEstancia,
  statusLabel,
  updateAccount,
  useAdminAccount,
  useAdminEstancias,
  type AccountStatus,
  type AdminRole,
} from '@/features/admin-real';
import { useAppState } from '@/state/AppContext';

export default function CuentaDetalleScreen() {
  const router = useRouter();
  const { session } = useAppState();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tenantId = session?.tenantId;
  const accountState = useAdminAccount(id, tenantId);
  const estanciasState = useAdminEstancias(tenantId);
  const account = accountState.data;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<AdminRole>('dueno');
  const [status, setStatus] = useState<AccountStatus>('activo');
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!account) return;
    setName(account.nombre);
    setEmail(account.email);
    setPhone(account.phone ?? '');
    setRole(account.role);
    setStatus(account.estado);
  }, [account]);

  async function save() {
    if (!id || !tenantId) return;
    setSaving(true);
    try {
      await updateAccount(id, tenantId, { nombre: name, email, phone, role, estado: status });
      await accountState.reload();
      Alert.alert('Cambios guardados', 'La cuenta quedo actualizada.');
    } catch (err) {
      Alert.alert('No se pudo guardar', err instanceof Error ? err.message : 'Revisa la conexion con Supabase.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleEstancia(estanciaId: string, assigned: boolean) {
    if (!id || !tenantId) return;
    setSaving(true);
    try {
      if (assigned) await removeAccountFromEstancia(tenantId, id, estanciaId);
      else await assignAccountToEstancia(tenantId, id, estanciaId, role);
      await Promise.all([accountState.reload(), estanciasState.reload()]);
    } catch (err) {
      Alert.alert('No se pudo asignar', err instanceof Error ? err.message : 'Revisa Supabase.');
    } finally {
      setSaving(false);
    }
  }

  if (accountState.loading && !account) {
    return (
      <AdminPage>
        <AdminHeader title="Editar cuenta" subtitle="Cargando datos reales" onBack={() => router.back()} />
        <View style={styles.loadingPage}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </AdminPage>
    );
  }

  if (!account) {
    return (
      <AdminPage>
        <AdminHeader title="Editar cuenta" subtitle="Sin datos" onBack={() => router.back()} />
        <View style={styles.loadingPage}>
          <Text style={styles.errorText}>{accountState.error || 'Cuenta no encontrada.'}</Text>
        </View>
      </AdminPage>
    );
  }

  return (
    <AdminPage>
      <AdminHeader title="Editar cuenta" subtitle="Rol, acceso y estancias" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AdminCard style={styles.profile}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name={role === 'superadmin' ? 'shield-crown-outline' : 'account-outline'} size={28} color={colors.primary} />
          </View>
          <View style={styles.profileText}>
            <Text style={styles.profileName}>{name}</Text>
            <Text style={styles.profileEmail}>{email}</Text>
          </View>
          <AdminBadge label={statusLabel(status)} tone={toneForStatus(status)} />
        </AdminCard>

        <SectionHeader icon="card-account-details-outline" title="Datos principales" />
        <AdminCard>
          <Field label="Nombre" icon="account-outline" value={name} onChangeText={setName} />
          <Field label="Email" icon="email-outline" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <Field label="Telefono" icon="phone-outline" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

          <Text style={styles.groupLabel}>Rol</Text>
          <View style={styles.segmentRow}>
            <Segment label="Dueño" selected={role === 'dueno'} onPress={() => setRole('dueno')} />
            <Segment label="Superadmin" selected={role === 'superadmin'} onPress={() => setRole('superadmin')} />
          </View>

          <Text style={styles.groupLabel}>Estado</Text>
          <View style={styles.segmentRow}>
            <Segment label="Activo" selected={status === 'activo'} onPress={() => setStatus('activo')} />
            <Segment label="Pendiente" selected={status === 'pendiente'} onPress={() => setStatus('pendiente')} />
            <Segment label="Suspendido" selected={status === 'inactivo'} onPress={() => setStatus('inactivo')} />
          </View>
        </AdminCard>

        <SectionHeader
          icon="barn"
          title="Estancias"
          action={
            <Pressable style={styles.linkButton} onPress={() => setSelectorOpen(true)}>
              <MaterialCommunityIcons name="link-plus" size={16} color={colors.primary} />
              <Text style={styles.linkButtonText}>Asignar</Text>
            </Pressable>
          }
        />
        <AdminCard>
          {account.estancias.length === 0 ? (
            <View style={styles.emptyAssignment}>
              <MaterialCommunityIcons name="map-marker-alert-outline" size={22} color={colors.warning} />
              <Text style={styles.emptyAssignmentText}>Sin estancia asignada</Text>
            </View>
          ) : (
            account.estancias.map((estancia) => (
              <View key={estancia.id} style={styles.estanciaRow}>
                <MaterialCommunityIcons name="barn" size={18} color={colors.primary} />
                <View style={styles.estanciaBody}>
                  <Text style={styles.estanciaName}>{estancia.nombre}</Text>
                  <Text style={styles.estanciaMeta}>{estancia.localidad}, {estancia.provincia}</Text>
                </View>
                <AdminBadge label={estancia.perimetroBloqueado ? 'Perimetro' : 'Pendiente'} tone={estancia.perimetroBloqueado ? 'success' : 'warning'} />
              </View>
            ))
          )}
        </AdminCard>

        <View style={styles.actionGrid}>
          <AdminPrimaryButton icon="content-save-outline" label={saving ? 'Guardando...' : 'Guardar cambios'} onPress={save} />
          <Pressable style={styles.secondaryAction} onPress={() => Alert.alert('Invitacion pendiente', 'La invitacion queda registrada en account_invitations.')}>
            <MaterialCommunityIcons name="email-fast-outline" size={19} color={colors.primary} />
            <Text style={styles.secondaryActionText}>Reenviar invitacion</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal visible={selectorOpen} animationType="slide" transparent onRequestClose={() => setSelectorOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Asignar estancia</Text>
              <Pressable onPress={() => setSelectorOpen(false)}>
                <MaterialCommunityIcons name="close" size={22} color={adminTheme.sub} />
              </Pressable>
            </View>
            {estanciasState.data.map((estancia) => {
              const assigned = account.estanciaIds.includes(estancia.id);
              return (
                <Pressable key={estancia.id} style={[styles.selectorRow, assigned && styles.selectorRowActive]} onPress={() => void toggleEstancia(estancia.id, assigned)}>
                  <MaterialCommunityIcons name={assigned ? 'check-circle' : 'barn'} size={18} color={assigned ? colors.success : colors.primary} />
                  <View style={styles.estanciaBody}>
                    <Text style={styles.estanciaName}>{estancia.nombre}</Text>
                    <Text style={styles.estanciaMeta}>{estancia.localidad}, {estancia.provincia}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>
    </AdminPage>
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
  profile: { alignItems: 'center', flexDirection: 'row', gap: spacing.md },
  avatar: { alignItems: 'center', backgroundColor: adminTheme.primarySoft, borderRadius: radius.lg, height: 58, justifyContent: 'center', width: 58 },
  profileText: { flex: 1 },
  profileName: { color: adminTheme.ink, fontSize: 18, fontWeight: '900' },
  profileEmail: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', marginTop: 3 },
  groupLabel: { color: adminTheme.sub, fontSize: 11, fontWeight: '900', marginBottom: spacing.xs, textTransform: 'uppercase' },
  segmentRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  segment: { alignItems: 'center', backgroundColor: '#F7F1E8', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, flexGrow: 1, minHeight: 42, justifyContent: 'center', paddingHorizontal: spacing.md },
  segmentActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  segmentText: { color: adminTheme.sub, fontSize: 12, fontWeight: '900' },
  segmentTextActive: { color: '#FFFFFF' },
  linkButton: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  linkButtonText: { color: colors.primary, fontSize: 12, fontWeight: '900' },
  emptyAssignment: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  emptyAssignmentText: { color: colors.warning, fontSize: 13, fontWeight: '900' },
  estanciaRow: { alignItems: 'center', borderBottomColor: adminTheme.line, borderBottomWidth: 1, flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.sm },
  estanciaBody: { flex: 1 },
  estanciaName: { color: adminTheme.ink, fontSize: 13, fontWeight: '900' },
  estanciaMeta: { color: adminTheme.sub, fontSize: 11, fontWeight: '700', marginTop: 2 },
  actionGrid: { gap: spacing.sm, marginTop: spacing.lg },
  secondaryAction: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, flexDirection: 'row', gap: spacing.sm, justifyContent: 'center', minHeight: 50 },
  secondaryActionText: { color: colors.primary, fontSize: 13, fontWeight: '900' },
  modalOverlay: { backgroundColor: 'rgba(16,22,18,0.35)', flex: 1, justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#FBF8F1', borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: spacing.lg },
  modalHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md },
  modalTitle: { color: adminTheme.ink, fontSize: 18, fontWeight: '900' },
  selectorRow: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm, padding: spacing.md },
  selectorRowActive: { borderColor: 'rgba(22,101,52,0.24)', backgroundColor: colors.successSoft },
});
