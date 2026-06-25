import { useEffect, useMemo, useState } from 'react';
import { Modal, StyleSheet, Text, View, Pressable, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { Button, ConfirmModal } from '@/components/ui';
import { useAppState } from '@/state/AppContext';

const MOTIVOS = [
  { id: 'muerte', label: 'Muerte', icon: 'skull', color: '#B71C1C' },
  { id: 'venta', label: 'Venta', icon: 'storefront', color: '#1B5E20' },
  { id: 'perdida', label: 'Pérdida', icon: 'map-marker-off', color: '#E65100' },
  { id: 'retiro', label: 'Retiro Interno', icon: 'logout-variant', color: '#37474F' },
] as const;

type MotivoId = (typeof MOTIVOS)[number]['id'];

export default function DarDeBajaScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { animals, deleteAnimal } = useAppState();
  const animal = useMemo(() => animals.find((item) => item.id === id), [animals, id]);
  const [animalSnapshot, setAnimalSnapshot] = useState(animal);

  const [reason, setReason] = useState<MotivoId | null>(null);
  const [subReason, setSubReason] = useState<string>('');
  const [fecha, setFecha] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0]; // YYYY-MM-DD
  });
  const [destino, setDestino] = useState('');
  const [notas, setNotas] = useState('');
  const [declarada, setDeclarada] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const activeAnimal = animal ?? animalSnapshot;

  useEffect(() => {
    if (animal) {
      setAnimalSnapshot(animal);
    }
  }, [animal]);

  if (!activeAnimal) {
    return (
      <View style={styles.center}>
        <Text style={styles.missingTitle}>Animal no encontrado</Text>
        <Pressable style={styles.btnBack} onPress={() => router.back()}>
          <Text style={styles.btnBackText}>Volver</Text>
        </Pressable>
      </View>
    );
  }

  const handleConfirmBaja = async () => {
    if (!reason) return;
    setIsDeleting(true);
    setConfirmVisible(false);
    try {
      await deleteAnimal(activeAnimal.id, {
        motivo: reason,
        causaEspecifica: subReason || undefined,
        destino: destino || undefined,
        fecha: fecha,
        notas: notas || undefined,
      });
      setSuccessVisible(true);
    } catch (e) {
      Alert.alert('Error', 'No pudimos completar la baja en este momento. Podés volver a intentar.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSuccessClose = () => {
    setSuccessVisible(false);
    // Redirigir de vuelta al listado principal de inventario
    router.replace('/(tabs)/inventory');
  };

  const isFormValid = reason !== null && declarada;
  const selectedReason = reason ? MOTIVOS.find((item) => item.id === reason) : null;
  const reviewItems = [
    { label: 'Animal', value: activeAnimal.nombre },
    { label: 'Caravana', value: activeAnimal.caravana },
    { label: 'Motivo', value: selectedReason?.label ?? 'Sin definir' },
    { label: 'Fecha', value: fecha },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Cabecera Transaccional */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Dar de Baja</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner Crítico de Advertencia */}
        <View style={styles.warningBanner}>
          <View style={styles.warningIconBadge}>
            <MaterialCommunityIcons name="alert-circle" size={22} color="#B71C1C" />
          </View>
          <View style={styles.warningTextContainer}>
            <Text style={styles.warningTitle}>Acción Irreversible</Text>
            <Text style={styles.warningDesc}>
              Estás por quitar este animal del inventario activo. El registro quedará guardado en el historial de bajas y el collar LoRa se liberará para reasignarlo.
            </Text>
          </View>
        </View>

        {/* Ficha Contextual del Animal */}
        <View style={styles.animalCard}>
          <View style={styles.animalIconWrapper}>
            <MaterialCommunityIcons name="cow" size={32} color="#7D491C" />
          </View>
          <View style={styles.animalInfo}>
            <View style={styles.badgeRow}>
              <View style={styles.caravanaBadge}>
              <Text style={styles.caravanaText}>{activeAnimal.caravana}</Text>
              </View>
              <Text style={styles.haText}>{activeAnimal.raza}</Text>
            </View>
            <Text style={styles.animalName}>{activeAnimal.nombre}</Text>
            <Text style={styles.animalMeta}>
              Lote: {activeAnimal.lote || 'Sin Lote'} • Categoria: {activeAnimal.categoria}
            </Text>
          </View>
        </View>

        <View style={styles.reviewCard}>
          <View style={styles.reviewHeader}>
            <Text style={styles.reviewTitle}>Resumen de la baja</Text>
            <Text style={styles.reviewPill}>Revisión final</Text>
          </View>
          <View style={styles.reviewGrid}>
            {reviewItems.map((item) => (
              <View key={item.label} style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>{item.label}</Text>
                <Text style={styles.reviewValue} numberOfLines={1}>
                  {item.value}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Formulario: Motivo de Baja */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Motivo de Baja</Text>
          <View style={styles.grid}>
            {MOTIVOS.map((item) => {
              const isSelected = reason === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    setReason(item.id);
                    setSubReason('');
                  }}
                  style={[
                    styles.gridItem,
                    isSelected && { borderColor: '#000000', borderWidth: 2 },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={item.icon as any}
                    size={32}
                    color={isSelected ? '#000000' : 'rgba(15, 15, 16, 0.4)'}
                  />
                  <Text style={[styles.gridLabel, isSelected && { fontWeight: '700', color: '#000000' }]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Campos Condicionales y Detalles */}
        <View style={styles.detailsCard}>
          {reason === 'muerte' && (
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Causa Específica</Text>
              <View style={styles.chipsRow}>
                {['Enfermedad', 'Accidente', 'Predador', 'Desconocida'].map((cause) => {
                  const isSelected = subReason === cause;
                  return (
                    <Pressable
                      key={cause}
                      onPress={() => setSubReason(cause)}
                      style={[styles.chip, isSelected && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                        {cause}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {reason === 'venta' && (
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Destino / Comprador</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ej. Frigorífico Sur, Estancia El Sol"
                value={destino}
                onChangeText={setDestino}
              />
            </View>
          )}

          {/* Fecha del Evento */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Fecha del Evento</Text>
            <View style={styles.inputIconWrapper}>
              <MaterialCommunityIcons
                name="calendar"
                size={18}
                color="rgba(15, 15, 16, 0.4)"
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.textInput, { paddingLeft: 38 }]}
                value={fecha}
                onChangeText={setFecha}
                placeholder="YYYY-MM-DD"
              />
            </View>
          </View>

          {/* Notas */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Notas del Responsable</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              multiline
              numberOfLines={3}
              placeholder="Describe brevemente las circunstancias observadas en campo..."
              value={notas}
              onChangeText={setNotas}
            />
          </View>
        </View>

        {/* Documentación Adjunta */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Documentación de Respaldo</Text>
          <Text style={styles.sectionDesc}>Añade fotos del incidente o remito de venta (Opcional).</Text>
          <View style={styles.docGrid}>
            <Pressable style={styles.docButton}>
              <MaterialCommunityIcons name="camera-plus-outline" size={24} color="rgba(15, 15, 16, 0.5)" />
              <Text style={styles.docBtnText}>Tomar Foto</Text>
            </Pressable>
            <Pressable style={styles.docButton}>
              <MaterialCommunityIcons name="file-upload-outline" size={24} color="rgba(15, 15, 16, 0.5)" />
              <Text style={styles.docBtnText}>Subir Archivo</Text>
            </Pressable>
          </View>
        </View>

        {/* Declaración Jurada */}
        <Pressable
          style={styles.checkboxRow}
          onPress={() => setDeclarada(!declarada)}
        >
          <View style={[styles.checkbox, declarada && styles.checkboxActive]}>
            {declarada && <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />}
          </View>
          <Text style={styles.checkboxLabel}>
            Declaro que la información proporcionada es verídica y confirmo que deseo{' '}
            <Text style={{ fontWeight: '700' }}>remover permanentemente</Text> este registro del sistema.
          </Text>
        </Pressable>
      </ScrollView>

      {/* Botón de Confirmación Flotante */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom > 0 ? insets.bottom : 16 }]}>
        <Pressable
          onPress={() => setConfirmVisible(true)}
          disabled={!isFormValid || isDeleting}
          style={[
            styles.confirmBtn,
            !isFormValid && styles.confirmBtnDisabled,
          ]}
        >
          {isDeleting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <MaterialCommunityIcons name="delete-forever" size={20} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.confirmBtnText}>Confirmar Baja Definitiva</Text>
            </>
          )}
        </Pressable>
      </View>

      <ConfirmModal
        visible={confirmVisible}
        title="Confirmar baja definitiva"
        description={`Vas a retirar a ${activeAnimal.nombre} (${activeAnimal.caravana}) del inventario activo.\n\n${selectedReason ? `Motivo seleccionado: ${selectedReason.label}.` : 'Seleccioná un motivo antes de confirmar.'}\n\nEsta acción mantendrá el registro en el historial de bajas.`}
        confirmLabel="Sí, dar de baja"
        cancelLabel="Volver"
        tone="danger"
        onCancel={() => setConfirmVisible(false)}
        onConfirm={handleConfirmBaja}
      />

      {/* Modal de Éxito y Liberación del Collar */}
      <Modal transparent visible={successVisible} animationType="fade" onRequestClose={handleSuccessClose}>
        <View style={styles.successOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={handleSuccessClose} />
          <View style={styles.successCard}>
            <View style={styles.successHero}>
              <View style={styles.successIconWrap}>
                <MaterialCommunityIcons name="check" size={34} color="#FFFFFF" />
              </View>
              <View style={styles.successHeading}>
                <Text style={styles.successKicker}>Operación completada</Text>
                <Text style={styles.successTitle}>Baja registrada</Text>
                <Text style={styles.successSubtitle}>
                  {activeAnimal.nombre} ya no figura en el inventario activo.
                </Text>
              </View>
            </View>

            <View style={styles.successSummary}>
              <View style={styles.successRow}>
                <Text style={styles.successLabel}>Animal</Text>
                <Text style={styles.successValue}>{activeAnimal.nombre}</Text>
              </View>
              <View style={styles.successRow}>
                <Text style={styles.successLabel}>Caravana</Text>
                <Text style={styles.successValue}>{activeAnimal.caravana}</Text>
              </View>
              <View style={styles.successRow}>
                <Text style={styles.successLabel}>Motivo</Text>
                <Text style={styles.successValue}>{selectedReason?.label ?? 'No informado'}</Text>
              </View>
              <View style={styles.successRow}>
                <Text style={styles.successLabel}>Estado</Text>
                <Text style={styles.successValue}>Historial de bajas</Text>
              </View>
            </View>

            <View style={styles.successNote}>
              <MaterialCommunityIcons name="archive-check-outline" size={18} color="#1B5E20" />
              <Text style={styles.successNoteText}>
                {activeAnimal.sensorLoRaId
                  ? `El collar LoRa ${activeAnimal.sensorLoRaId} quedó liberado para reasignación.`
                  : 'El registro quedó guardado correctamente para auditoría interna.'}
              </Text>
            </View>

            <View style={styles.successActions}>
              <Button label="Volver al inventario" onPress={handleSuccessClose} fullWidth />
            </View>
          </View>
        </View>
      </Modal>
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
    width: 65,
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
    width: 65,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 110,
  },
  warningBanner: {
    flexDirection: 'row',
    padding: 14,
    backgroundColor: '#FFEAE8',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(211, 47, 47, 0.15)',
    marginBottom: 16,
  },
  warningIcon: {
    marginRight: 10,
    marginTop: 2,
  },
  warningIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFF3F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 1,
  },
  warningTextContainer: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#B71C1C',
    marginBottom: 4,
  },
  warningDesc: {
    fontSize: 12,
    color: '#B71C1C',
    lineHeight: 18,
    opacity: 0.9,
  },
  animalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FCFCFD',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    marginBottom: 14,
    ...shadow.card,
  },
  animalIconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 8,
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
  reviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    padding: 16,
    marginBottom: 20,
    ...shadow.card,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  reviewTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000000',
  },
  reviewPill: {
    fontSize: 10,
    fontWeight: '700',
    color: '#B71C1C',
    backgroundColor: '#FFEAE8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  reviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  reviewItem: {
    width: '48%',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  reviewLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.45)',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  reviewValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000000',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 10,
  },
  sectionDesc: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.5)',
    marginTop: -6,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridItem: {
    flex: 1,
    minWidth: '45%',
    height: 86,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 12,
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
    borderRadius: 12,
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
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
  },
  chipActive: {
    backgroundColor: '#7D491C',
    borderColor: '#7D491C',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  inputIconWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 10,
  },
  textInput: {
    width: '100%',
    height: 44,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.12)',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#000000',
  },
  textArea: {
    height: 72,
    textAlignVertical: 'top',
    paddingVertical: 10,
  },
  docGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  docButton: {
    flex: 1,
    height: 76,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(6, 35, 34, 0.15)',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  docBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(15, 15, 16, 0.5)',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    padding: 14,
    marginBottom: 16,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: 'rgba(211, 47, 47, 0.4)',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  checkboxActive: {
    backgroundColor: '#B71C1C',
    borderColor: '#B71C1C',
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 13,
    color: '#000000',
    lineHeight: 18,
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
    height: 48,
    backgroundColor: '#B71C1C',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#B71C1C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  confirmBtnDisabled: {
    backgroundColor: 'rgba(183, 28, 28, 0.4)',
    elevation: 0,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  successOverlay: {
    flex: 1,
    backgroundColor: 'rgba(8, 17, 11, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  successCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(27, 94, 32, 0.12)',
    ...shadow.modal,
  },
  successHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 18,
  },
  successIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#1B5E20',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1B5E20',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 4,
  },
  successHeading: {
    flex: 1,
  },
  successKicker: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: '#1B5E20',
    marginBottom: 4,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#07130B',
    marginBottom: 6,
  },
  successSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(7, 19, 11, 0.62)',
  },
  successSummary: {
    backgroundColor: '#F7FBF7',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(27, 94, 32, 0.08)',
    padding: 14,
    gap: 10,
  },
  successRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  successLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(15, 15, 16, 0.45)',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    flex: 1,
  },
  successValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#07130B',
    flex: 1,
    textAlign: 'right',
  },
  successNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 16,
    paddingHorizontal: 2,
  },
  successNoteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(7, 19, 11, 0.7)',
  },
  successActions: {
    marginTop: 18,
  },
});
