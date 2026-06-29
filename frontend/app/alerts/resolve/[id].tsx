import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { ConfirmModal } from '@/components/ui';
import { useAppState } from '@/state/AppContext';

const RESOLUTION_OPTIONS = [
  { id: 'inspeccion', label: 'Inspección Física', icon: 'binoculars', color: '#1B5E20', bg: '#EAF5EB' },
  { id: 'falsa_alarma', label: 'Falsa Alarma', icon: 'alert-minus', color: '#37474F', bg: '#ECEFF1' },
  { id: 'retorno_campo', label: 'Retorno al Lote', icon: 'map-marker-check', color: '#E65100', bg: '#FFF3E0' },
  { id: 'veterinario', label: 'Chequeo Veterinario', icon: 'heart-pulse', color: '#2563EB', bg: '#EFF6FF' },
] as const;

type ResolutionOptionId = (typeof RESOLUTION_OPTIONS)[number]['id'];

export default function ResolveAlertScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { alerts, animals, resolveAlert, session } = useAppState();

  const alertItem = useMemo(() => alerts.find((a) => String(a.id) === id), [alerts, id]);
  const animal = useMemo(() => {
    if (!alertItem) return null;
    return animals.find((a) => a.caravana === alertItem.animalId || a.id === alertItem.animalId);
  }, [animals, alertItem]);

  const [motive, setMotive] = useState<ResolutionOptionId | null>(null);
  const [notes, setNotes] = useState('');
  const [operator, setOperator] = useState(() => session?.fullName || 'Gregorio Videla');
  const [successVisible, setSuccessVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleConfirmResolve = async () => {
    if (!motive || !alertItem) return;
    setIsSaving(true);
    try {
      const selectedOption = RESOLUTION_OPTIONS.find((opt) => opt.id === motive);
      await resolveAlert(alertItem.id, {
        motivo: selectedOption?.label || motive,
        notas: notes || undefined,
        operador: operator || undefined,
      });
      setSuccessVisible(true);
    } catch (e) {
      Alert.alert('Error', 'No se pudo resolver la alerta. Intente nuevamente.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSuccessClose = () => {
    setSuccessVisible(false);
    router.replace('/(tabs)/alerts');
  };

  const isFormValid = motive !== null && operator.trim().length > 0;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Resolver Alerta</Text>
        <View style={styles.headerSpacer} />
      </View>

      {!alertItem ? (
        <View style={styles.center}>
          <Text style={styles.missingTitle}>Alerta no encontrada</Text>
          <Pressable style={styles.btnBack} onPress={() => router.back()}>
            <Text style={styles.btnBackText}>Volver</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.animalCard}>
              <View style={styles.animalIconWrapper}>
                <MaterialCommunityIcons name="cow" size={32} color="#7D491C" />
              </View>
              <View style={styles.animalInfo}>
                <View style={styles.badgeRow}>
                  <View style={styles.caravanaBadge}>
                    <Text style={styles.caravanaText}>{alertItem.animalId}</Text>
                  </View>
                  <Text style={styles.haText}>{alertItem.timestamp}</Text>
                </View>
                <Text style={styles.animalName}>{animal ? animal.nombre : 'Collar / Sensor'}</Text>
                <Text style={styles.animalMeta} numberOfLines={1}>
                  {alertItem.message}
                </Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Motivo de Resolución</Text>
              <Text style={styles.sectionDesc}>Selecciona la acción realizada para mitigar esta alerta.</Text>
              
              <View style={styles.grid}>
                {RESOLUTION_OPTIONS.map((item) => {
                  const isSelected = motive === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setMotive(item.id)}
                      style={[
                        styles.gridItem,
                        isSelected && { borderColor: '#7D491C', borderWidth: 2, backgroundColor: item.bg },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={item.icon as any}
                        size={28}
                        color={isSelected ? '#7D491C' : 'rgba(15, 15, 16, 0.4)'}
                      />
                      <Text style={[styles.gridLabel, isSelected && { fontWeight: '700', color: '#7D491C' }]}>
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.detailsCard}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Responsable / Operador</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Nombre del responsable"
                  value={operator}
                  onChangeText={setOperator}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Notas y Observaciones</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  multiline
                  numberOfLines={4}
                  placeholder="Describe lo observado o detalles del tratamiento veterinario realizado..."
                  value={notes}
                  onChangeText={setNotes}
                />
              </View>
            </View>
          </ScrollView>

          <View style={[styles.bottomBar, { paddingBottom: insets.bottom > 0 ? insets.bottom : 16 }]}>
            <Pressable
              onPress={handleConfirmResolve}
              disabled={!isFormValid || isSaving}
              style={[
                styles.confirmBtn,
                !isFormValid && styles.confirmBtnDisabled,
              ]}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <MaterialCommunityIcons name="checkbox-marked-circle-outline" size={20} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.confirmBtnText}>Resolver Alerta Definitivamente</Text>
                </>
              )}
            </Pressable>
          </View>
        </>
      )}

      <ConfirmModal
        visible={successVisible}
        title="¡Alerta Resuelta!"
        description="El evento ha sido registrado en el archivo histórico y su collar se encuentra en estado operativo estable."
        confirmLabel="Entendido"
        cancelLabel="Cerrar"
        tone="default"
        onCancel={handleSuccessClose}
        onConfirm={handleSuccessClose}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  missingTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 16,
  },
  btnBack: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#7D491C',
    borderRadius: 8,
  },
  btnBackText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(6, 35, 34, 0.08)',
  },
  headerBtn: {
    width: 75,
    justifyContent: 'center',
  },
  cancelText: {
    color: 'rgba(15, 15, 16, 0.6)',
    fontSize: 14,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
  },
  headerSpacer: {
    width: 75,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 110,
  },
  animalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    marginBottom: 24,
    ...shadow.card,
  },
  animalIconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: 'rgba(125, 73, 28, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  animalInfo: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  caravanaBadge: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  caravanaText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#374151',
  },
  haText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.4)',
  },
  animalName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
  },
  animalMeta: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.5)',
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 6,
  },
  sectionDesc: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.5)',
    marginBottom: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridItem: {
    flex: 1,
    minWidth: '45%',
    height: 90,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...shadow.card,
  },
  gridLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(15, 15, 16, 0.5)',
  },
  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    padding: 16,
    marginBottom: 20,
    gap: 16,
    ...shadow.card,
  },
  fieldGroup: {},
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.5)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  textInput: {
    width: '100%',
    height: 48,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.12)',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#000000',
  },
  textArea: {
    height: 90,
    textAlignVertical: 'top',
    paddingVertical: 12,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: 'rgba(6, 35, 34, 0.08)',
    paddingHorizontal: 16,
    paddingTop: 12,
    zIndex: 10,
  },
  confirmBtn: {
    height: 50,
    backgroundColor: '#166534',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#166534',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  confirmBtnDisabled: {
    backgroundColor: 'rgba(22, 101, 52, 0.4)',
    elevation: 0,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
