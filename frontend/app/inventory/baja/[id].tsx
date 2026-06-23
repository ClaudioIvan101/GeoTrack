import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { ConfirmModal } from '@/components/ui';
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

  const [reason, setReason] = useState<MotivoId | null>(null);
  const [subReason, setSubReason] = useState<string>('');
  const [fecha, setFecha] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0]; // YYYY-MM-DD
  });
  const [destino, setDestino] = useState('');
  const [notas, setNotas] = useState('');
  const [declarada, setDeclarada] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!animal) {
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
    try {
      await deleteAnimal(animal.id, {
        motivo: reason,
        causaEspecifica: subReason || undefined,
        destino: destino || undefined,
        fecha: fecha,
        notas: notas || undefined,
      });
      setSuccessVisible(true);
    } catch (e) {
      Alert.alert('Error', 'No se pudo procesar la baja. Intente nuevamente.');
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
          <MaterialCommunityIcons name="alert-circle" size={24} color="#B71C1C" style={styles.warningIcon} />
          <View style={styles.warningTextContainer}>
            <Text style={styles.warningTitle}>Acción Irreversible</Text>
            <Text style={styles.warningDesc}>
              Estás a punto de remover este animal de tus registros activos. Esta acción no se puede deshacer y liberará su collar LoRa asociado.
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
                <Text style={styles.caravanaText}>{animal.caravana}</Text>
              </View>
              <Text style={styles.haText}>{animal.raza}</Text>
            </View>
            <Text style={styles.animalName}>{animal.nombre}</Text>
            <Text style={styles.animalMeta}>
              Lote: {animal.lote || 'Sin Lote'} • Categoria: {animal.categoria}
            </Text>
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
          onPress={handleConfirmBaja}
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

      {/* Modal de Éxito y Liberación del Collar */}
      <ConfirmModal
        visible={successVisible}
        title="¡Baja Confirmada!"
        description={`El animal ha sido removido de los registros activos.\n\n${
          animal.sensorLoRaId
            ? `El collar LoRa (${animal.sensorLoRaId}) ha sido desvinculado con éxito y se encuentra liberado para ser reasignado a otro animal.`
            : 'El collar ha sido desvinculado y liberado con éxito.'
        }`}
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
    padding: 14,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    marginBottom: 20,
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
});
