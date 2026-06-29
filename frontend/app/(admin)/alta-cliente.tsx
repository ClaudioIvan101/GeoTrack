import { useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import {
  AdminBadge,
  AdminCard,
  AdminHeader,
  AdminPage,
  AdminPrimaryButton,
  Field,
  SectionHeader,
  adminTheme,
} from '@/components/admin/AdminUI';
import { colors, radius, spacing } from '@/constants/colors';
import { createPendingAccount, useAdminEstancias, type AccountStatus, type AdminRole } from '@/features/admin-real';
import { useAppState } from '@/state/AppContext';

export default function AltaClienteScreen() {
  const router = useRouter();
  const { session } = useAppState();
  const tenantId = session?.tenantId;
  const estancias = useAdminEstancias(tenantId);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<AdminRole>('dueno');
  const [status, setStatus] = useState<AccountStatus>('pendiente');
  const [estanciaId, setEstanciaId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedEstancia = useMemo(() => estancias.data.find((estancia) => estancia.id === estanciaId), [estanciaId, estancias.data]);

  async function handleSave() {
    if (!tenantId) {
      Alert.alert('Tenant no disponible', 'Volver a iniciar sesion para cargar el tenant.');
      return;
    }
    if (!fullName.trim() || !email.trim()) {
      Alert.alert('Datos incompletos', 'Completa nombre y email para crear la cuenta.');
      return;
    }

    setSaving(true);
    try {
      await createPendingAccount({
        tenantId,
        nombre: fullName,
        email,
        phone,
        role,
        estado: status,
        estanciaId,
      });
      Alert.alert('Cuenta pendiente creada', 'Se registro la cuenta y la invitacion segura. No se creo usuario Auth desde el frontend.', [
        { text: 'Ver cuentas', onPress: () => router.replace('/(admin)/cuentas' as any) },
      ]);
    } catch (err) {
      Alert.alert('No se pudo crear', err instanceof Error ? err.message : 'Revisa Supabase.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminPage>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <AdminHeader title="Crear cuenta" subtitle="Cuenta real pendiente e invitacion segura" onBack={() => router.back()} />

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <AdminCard style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <MaterialCommunityIcons name="account-plus-outline" size={24} color={colors.primary} />
            </View>
            <View style={styles.summaryText}>
              <Text style={styles.summaryTitle}>{fullName || 'Nueva cuenta'}</Text>
              <Text style={styles.summarySub}>{email || 'Sin email'} · {selectedEstancia?.nombre ?? 'Sin estancia'}</Text>
            </View>
            <AdminBadge label={status === 'activo' ? 'Activo' : status === 'pendiente' ? 'Pendiente' : 'Suspendido'} tone={status === 'activo' ? 'success' : status === 'pendiente' ? 'warning' : 'danger'} />
          </AdminCard>

          <SectionHeader icon="card-account-details-outline" title="Identidad" />
          <AdminCard>
            <Field icon="account-outline" label="Nombre completo" value={fullName} onChangeText={setFullName} placeholder="Gregorio Videla" />
            <Field icon="email-outline" label="Email" value={email} onChangeText={setEmail} placeholder="dueno@estancia.com" keyboardType="email-address" autoCapitalize="none" />
            <Field icon="phone-outline" label="Telefono" value={phone} onChangeText={setPhone} placeholder="+54 9 379..." keyboardType="phone-pad" />
          </AdminCard>

          <SectionHeader icon="shield-account-outline" title="Rol y estado" />
          <AdminCard>
            <Text style={styles.groupLabel}>Rol</Text>
            <View style={styles.segmentRow}>
              <Segment label="Dueno" selected={role === 'dueno'} onPress={() => setRole('dueno')} />
              <Segment label="Superadmin" selected={role === 'superadmin'} onPress={() => setRole('superadmin')} />
            </View>

            <Text style={styles.groupLabel}>Estado inicial</Text>
            <View style={styles.segmentRow}>
              <Segment label="Activo" selected={status === 'activo'} onPress={() => setStatus('activo')} />
              <Segment label="Pendiente" selected={status === 'pendiente'} onPress={() => setStatus('pendiente')} />
              <Segment label="Suspendido" selected={status === 'inactivo'} onPress={() => setStatus('inactivo')} />
            </View>
          </AdminCard>

          <SectionHeader icon="barn" title="Estancia asignada" />
          <AdminCard>
            <View style={styles.estanciaList}>
              {estancias.data.map((estancia) => {
                const selected = estanciaId === estancia.id;
                return (
                  <Pressable key={estancia.id} style={[styles.estanciaOption, selected && styles.estanciaOptionActive]} onPress={() => setEstanciaId(selected ? null : estancia.id)}>
                    <MaterialCommunityIcons name="barn" size={19} color={selected ? '#FFFFFF' : colors.primary} />
                    <View style={styles.estanciaText}>
                      <Text style={[styles.estanciaName, selected && styles.estanciaNameActive]}>{estancia.nombre}</Text>
                      <Text style={[styles.estanciaMeta, selected && styles.estanciaMetaActive]}>{estancia.localidad}, {estancia.provincia}</Text>
                    </View>
                    {selected ? <MaterialCommunityIcons name="check-circle" size={18} color="#FFFFFF" /> : null}
                  </Pressable>
                );
              })}
            </View>
          </AdminCard>

          <AdminCard style={styles.noteCard}>
            <MaterialCommunityIcons name="shield-lock-outline" size={18} color={colors.primary} />
            <Text style={styles.noteText}>El frontend no crea usuarios Auth con permisos admin. Queda una invitacion pendiente para conectar luego con Edge Function o Laravel.</Text>
          </AdminCard>

          <View style={styles.actions}>
            <AdminPrimaryButton icon="account-check-outline" label={saving ? 'Creando...' : 'Crear cuenta pendiente'} onPress={handleSave} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  summaryCard: { alignItems: 'center', flexDirection: 'row', gap: spacing.md },
  summaryIcon: { alignItems: 'center', backgroundColor: adminTheme.primarySoft, borderRadius: radius.md, height: 46, justifyContent: 'center', width: 46 },
  summaryText: { flex: 1 },
  summaryTitle: { color: adminTheme.ink, fontSize: 16, fontWeight: '900' },
  summarySub: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', marginTop: 3 },
  groupLabel: { color: adminTheme.sub, fontSize: 11, fontWeight: '900', marginBottom: spacing.xs, textTransform: 'uppercase' },
  segmentRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  segment: { alignItems: 'center', backgroundColor: '#F7F1E8', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, flexGrow: 1, minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md },
  segmentActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  segmentText: { color: adminTheme.sub, fontSize: 13, fontWeight: '900' },
  segmentTextActive: { color: '#FFFFFF' },
  estanciaList: { gap: spacing.sm },
  estanciaOption: { alignItems: 'center', backgroundColor: '#F7F1E8', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, flexDirection: 'row', gap: spacing.sm, minHeight: 60, padding: spacing.md },
  estanciaOptionActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  estanciaText: { flex: 1 },
  estanciaName: { color: adminTheme.ink, fontSize: 13, fontWeight: '900' },
  estanciaMeta: { color: adminTheme.sub, fontSize: 11, fontWeight: '700', marginTop: 2 },
  estanciaNameActive: { color: '#FFFFFF' },
  estanciaMetaActive: { color: 'rgba(255,255,255,0.72)' },
  noteCard: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  noteText: { color: adminTheme.sub, flex: 1, fontSize: 12, fontWeight: '800', lineHeight: 18 },
  actions: { marginTop: spacing.lg },
});
