import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { AdminCard, AdminHeader, AdminPage, AdminPrimaryButton, Field, SectionHeader, adminTheme } from '@/components/admin/AdminUI';
import { colors, radius, spacing } from '@/constants/colors';
import { createEstancia, useAdminAccounts, type EstanciaStatus } from '@/features/admin-real';
import { useAppState } from '@/state/AppContext';

export default function NuevaEstanciaScreen() {
  const router = useRouter();
  const { session } = useAppState();
  const tenantId = session?.tenantId;
  const accounts = useAdminAccounts(tenantId);
  const duenos = accounts.data.filter((account) => account.role === 'dueno');
  const [name, setName] = useState('');
  const [province, setProvince] = useState('');
  const [locality, setLocality] = useState('');
  const [hectares, setHectares] = useState('');
  const [status, setStatus] = useState<EstanciaStatus>('pendiente_configuracion');
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!tenantId) {
      Alert.alert('Tenant no disponible', 'Volver a iniciar sesion para cargar el tenant.');
      return;
    }
    if (!name.trim()) {
      Alert.alert('Nombre requerido', 'Agrega el nombre de la estancia.');
      return;
    }
    setSaving(true);
    try {
      const estancia = await createEstancia({
        tenantId,
        nombre: name,
        provincia: province,
        localidad: locality,
        hectareas: Number(hectares) || 0,
        estado: status,
        ownerAccountId: ownerId,
      });
      Alert.alert('Estancia creada', 'La estancia quedo guardada en Supabase.', [
        { text: 'Abrir', onPress: () => router.replace(`/(admin)/estancias/${estancia.id}` as any) },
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
        <AdminHeader title="Nueva estancia" subtitle="Campo real del tenant" onBack={() => router.back()} />

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <AdminCard style={styles.hero}>
            <View style={styles.heroIcon}>
              <MaterialCommunityIcons name="barn" size={26} color={colors.primary} />
            </View>
            <View style={styles.heroBody}>
              <Text style={styles.heroTitle}>{name || 'Nueva estancia'}</Text>
              <Text style={styles.heroSub}>{locality || 'Localidad'}, {province || 'Provincia'}</Text>
            </View>
          </AdminCard>

          <SectionHeader icon="clipboard-text-outline" title="Datos basicos" />
          <AdminCard>
            <Field label="Nombre" icon="barn" value={name} onChangeText={setName} placeholder="Estancia El Ombu" />
            <Field label="Provincia" icon="map-marker-outline" value={province} onChangeText={setProvince} placeholder="Corrientes" />
            <Field label="Localidad" icon="map-marker-radius-outline" value={locality} onChangeText={setLocality} placeholder="Mercedes" />
            <Field label="Hectareas" icon="ruler-square" value={hectares} onChangeText={setHectares} keyboardType="numeric" placeholder="1240" />

            <Text style={styles.groupLabel}>Estado</Text>
            <View style={styles.segmentRow}>
              <Segment label="Activa" selected={status === 'activa'} onPress={() => setStatus('activa')} />
              <Segment label="Pendiente" selected={status === 'pendiente_configuracion'} onPress={() => setStatus('pendiente_configuracion')} />
              <Segment label="Suspendida" selected={status === 'inactiva'} onPress={() => setStatus('inactiva')} />
            </View>
          </AdminCard>

          <SectionHeader icon="account-tie-outline" title="Dueno asignado" />
          <AdminCard>
            <View style={styles.ownerList}>
              {duenos.map((account) => {
                const selected = ownerId === account.id;
                return (
                  <Pressable key={account.id} style={[styles.ownerOption, selected && styles.ownerOptionActive]} onPress={() => setOwnerId(selected ? null : account.id)}>
                    <MaterialCommunityIcons name="account-outline" size={18} color={selected ? '#FFFFFF' : colors.primary} />
                    <View style={styles.ownerText}>
                      <Text style={[styles.ownerName, selected && styles.ownerNameActive]}>{account.nombre}</Text>
                      <Text style={[styles.ownerEmail, selected && styles.ownerEmailActive]}>{account.email}</Text>
                    </View>
                    {selected ? <MaterialCommunityIcons name="check-circle" size={18} color="#FFFFFF" /> : null}
                  </Pressable>
                );
              })}
              {duenos.length === 0 ? <Text style={styles.emptyText}>No hay duenios reales cargados todavia.</Text> : null}
            </View>
          </AdminCard>

          <View style={styles.actions}>
            <AdminPrimaryButton icon="content-save-outline" label={saving ? 'Creando...' : 'Crear estancia'} onPress={save} />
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
  hero: { alignItems: 'center', flexDirection: 'row', gap: spacing.md },
  heroIcon: { alignItems: 'center', backgroundColor: adminTheme.primarySoft, borderRadius: radius.md, height: 52, justifyContent: 'center', width: 52 },
  heroBody: { flex: 1 },
  heroTitle: { color: adminTheme.ink, fontSize: 17, fontWeight: '900' },
  heroSub: { color: adminTheme.sub, fontSize: 12, fontWeight: '700', marginTop: 3 },
  groupLabel: { color: adminTheme.sub, fontSize: 11, fontWeight: '900', marginBottom: spacing.xs, textTransform: 'uppercase' },
  segmentRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  segment: { alignItems: 'center', backgroundColor: '#F7F1E8', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, flexGrow: 1, minHeight: 42, justifyContent: 'center', paddingHorizontal: spacing.md },
  segmentActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  segmentText: { color: adminTheme.sub, fontSize: 12, fontWeight: '900' },
  segmentTextActive: { color: '#FFFFFF' },
  ownerList: { gap: spacing.sm },
  ownerOption: { alignItems: 'center', backgroundColor: '#F7F1E8', borderColor: adminTheme.border, borderRadius: radius.md, borderWidth: 1, flexDirection: 'row', gap: spacing.sm, minHeight: 58, padding: spacing.md },
  ownerOptionActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  ownerText: { flex: 1 },
  ownerName: { color: adminTheme.ink, fontSize: 13, fontWeight: '900' },
  ownerEmail: { color: adminTheme.sub, fontSize: 11, fontWeight: '700', marginTop: 2 },
  ownerNameActive: { color: '#FFFFFF' },
  ownerEmailActive: { color: 'rgba(255,255,255,0.72)' },
  emptyText: { color: adminTheme.sub, fontSize: 13, fontWeight: '800' },
  actions: { marginTop: spacing.lg },
});
