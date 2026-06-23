import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable, Alert, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ArrowLeft, User, QrCode, Tag, Award, Layers, Scale, Battery, Sparkles, ChevronRight } from 'lucide-react-native';
import { colors, spacing, typography, shadow } from '@/constants/colors';
import { Badge, Button, ConfirmModal, TextField } from '@/components/ui';
import { useAppState } from '@/state/AppContext';
import { MobileTelemetryControl } from '@/features/simulation/components/MobileTelemetryControl';
import { EscanerCaravana } from '@/features/rodeo/components/EscanerCaravana';
import { apiGet } from '@/api/client';
import type { CategoriaAnimal } from '@/features/rodeo/types/animal.types';

const CATEGORIES: CategoriaAnimal[] = ['Vaca', 'Vaquillona', 'Ternero', 'Toro', 'Novillo'];

type ResolvedDeviceResponse = {
  dispositivo: {
    id: number;
    codigo: string;
    tipo: string;
    fuente_datos: string;
  };
};

export default function AnimalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { animals, updateAnimal } = useAppState();
  const animal = useMemo(() => animals.find((item) => item.id === id), [animals, id]);

  const [editing, setEditing] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);

  // Form states matching new.tsx
  const [draftName, setDraftName] = useState(animal?.nombre ?? '');
  const [draftCaravana, setDraftCaravana] = useState(animal?.caravana ?? '');
  const [draftCategoria, setDraftCategoria] = useState<CategoriaAnimal>(animal?.categoria || 'Vaca');
  const [draftRaza, setDraftRaza] = useState(animal?.raza ?? '');
  const [draftLote, setDraftLote] = useState(animal?.lote ?? '');
  const [draftWeight, setDraftWeight] = useState(String(animal?.pesoKg ?? ''));
  const [draftSensorLoRaId, setDraftSensorLoRaId] = useState(animal?.sensorLoRaId ?? '');
  const [draftDispositivoId, setDraftDispositivoId] = useState<number | undefined>(animal?.dispositivoId);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerError, setScannerError] = useState('');
  const [scannerLoading, setScannerLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(() => {
    return (
      draftName.trim() !== (animal?.nombre ?? '') ||
      draftCaravana.trim() !== (animal?.caravana ?? '') ||
      draftCategoria !== (animal?.categoria ?? 'Vaca') ||
      draftRaza.trim() !== (animal?.raza ?? '') ||
      draftLote.trim() !== (animal?.lote ?? '') ||
      draftWeight.trim() !== String(animal?.pesoKg ?? '') ||
      draftSensorLoRaId.trim() !== (animal?.sensorLoRaId ?? '')
    );
  }, [draftName, draftCaravana, draftCategoria, draftRaza, draftLote, draftWeight, draftSensorLoRaId, animal]);

  if (!animal) {
    return (
      <View style={styles.center}>
        <Text style={styles.missingTitle}>Animal no encontrado</Text>
        <Button label="Volver" onPress={() => router.back()} />
      </View>
    );
  }

  const batteryColor = animal.bateria < 20 ? colors.alert : animal.bateria < 60 ? colors.warning : colors.success;

  function validate() {
    const nextErrors: Record<string, string> = {};
    if (!draftCaravana.trim()) nextErrors.caravana = 'Caravana obligatoria.';
    if (!draftName.trim()) nextErrors.nombre = 'Nombre obligatorio.';

    if (draftWeight.trim()) {
      const weight = Number(draftWeight);
      if (Number.isNaN(weight) || weight <= 0) {
        nextErrors.pesoKg = 'Peso inválido.';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    setConfirmSaveOpen(true);
  }

  async function resolveQrDevice(rawCode: string) {
    if (scannerLoading) return;
    setScannerError('');
    setScannerLoading(true);

    let token = rawCode.trim();
    try {
      const parsed = JSON.parse(token) as { qr_token?: string; device_code?: string };
      token = parsed.qr_token || parsed.device_code || token;
    } catch {}

    try {
      const response = await apiGet<ResolvedDeviceResponse>(`/dispositivos/qr/${encodeURIComponent(token)}`);
      setDraftSensorLoRaId(response.dispositivo.codigo);
      setDraftDispositivoId(response.dispositivo.id);
      setScannerOpen(false);
    } catch {
      setScannerError('No se pudo vincular el collar. Formato de QR inválido.');
    } finally {
      setScannerLoading(false);
    }
  }

  function executeSave() {
    if (!animal) return;
    setConfirmSaveOpen(false);
    setSaving(true);
    updateAnimal(animal.id, {
      nombre: draftName.trim(),
      caravana: draftCaravana.trim(),
      categoria: draftCategoria,
      raza: draftRaza.trim(),
      lote: draftLote.trim(),
      pesoKg: draftWeight ? Number(draftWeight) : 0,
      sensorLoRaId: draftSensorLoRaId.trim() || undefined,
      dispositivoId: draftDispositivoId,
    })
      .then(() => {
        setEditing(false);
        setSaving(false);
      })
      .catch(() => {
        setSaving(false);
        Alert.alert('Error', 'No se pudieron guardar los cambios.');
      });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.container}>
        <Stack.Screen
          options={{
            title: editing ? 'Editar Animal' : 'Ficha del Animal',
            headerShadowVisible: false,
            headerStyle: { backgroundColor: '#FFFFFF' },
            headerBackVisible: false,
            headerLeft: () => (
              <Pressable
                onPress={() => {
                  if (editing) {
                    if (dirty) setConfirmCancelOpen(true);
                    else setEditing(false);
                  } else {
                    router.back();
                  }
                }}
                style={styles.backBtnRound}
              >
                <ArrowLeft size={20} color="#000000" />
              </Pressable>
            ),
          }}
        />

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {editing ? (
            /* ──────────────────────────────────────────────────────────
               MODO EDICIÓN (Consistente con alta/new.tsx)
               ────────────────────────────────────────────────────────── */
            <View>
              <Text style={styles.sectionHeading}>Actualizar datos</Text>
              <Text style={styles.sectionSubtitle}>Modifica la información y vuelve a guardar la ficha del animal.</Text>

              <TextField
                label="Nombre del animal"
                value={draftName}
                onChangeText={setDraftName}
                error={errors.nombre}
              />

              <TextField
                label="Caravana"
                value={draftCaravana}
                onChangeText={setDraftCaravana}
                error={errors.caravana}
              />

              <View style={styles.fieldSpace}>
                <Button
                  label={draftDispositivoId ? 'Cambiar collar QR' : 'Vincular collar por QR'}
                  variant="outline"
                  icon="qrcode-scan"
                  onPress={() => setScannerOpen(true)}
                  fullWidth
                />
                <Button
                  label="Usar collar demo"
                  variant="ghost"
                  icon="tag-outline"
                  onPress={() => void resolveQrDevice('SIM-COLLAR-001')}
                  fullWidth
                />
                {draftDispositivoId ? (
                  <View style={styles.deviceResolved}>
                    <MaterialCommunityIcons name="check-circle" size={18} color={colors.success} />
                    <Text style={styles.deviceResolvedText}>Collar vinculado: {draftSensorLoRaId}</Text>
                  </View>
                ) : (
                  <Text style={styles.qrHint}>Opcional para ficha, requerido para telemetría activa.</Text>
                )}
              </View>

              {/* Categoría Selector (Botones alineados) */}
              <View style={styles.categoryWrap}>
                <Text style={styles.categoryLabel}>Categoría</Text>
                <View style={styles.categoryRow}>
                  {CATEGORIES.map((category) => {
                    const selected = draftCategoria === category;
                    return (
                      <Pressable
                        key={category}
                        style={[
                          styles.categoryButton,
                          selected && styles.categoryButtonSelected
                        ]}
                        onPress={() => setDraftCategoria(category)}
                      >
                        <Text style={[styles.categoryButtonText, selected && styles.categoryButtonTextSelected]}>
                          {category}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <TextField
                label="Raza"
                value={draftRaza}
                onChangeText={setDraftRaza}
              />

              <TextField
                label="Lote / Potrero"
                value={draftLote}
                onChangeText={setDraftLote}
              />

              <TextField
                label="Peso (kg) (Opcional)"
                value={draftWeight}
                onChangeText={setDraftWeight}
                keyboardType="numeric"
                error={errors.pesoKg}
              />

              <View style={styles.actionsEdit}>
                <Button
                  label={saving ? 'Guardando...' : 'Guardar Cambios'}
                  onPress={handleSave}
                  fullWidth
                  style={{ backgroundColor: '#7D491C' }}
                />
                <Pressable onPress={() => setEditing(false)} style={styles.cancelLink}>
                  <Text style={styles.cancelLinkText}>Cancelar</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            /* ──────────────────────────────────────────────────────────
               MODO VISTA (Ficha Animal Stitch Premium)
               ────────────────────────────────────────────────────────── */
            <View>
              {/* Header Ficha Premium */}
              <View style={styles.fichaHeader}>
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarLetter}>{animal.categoria[0]}</Text>
                </View>
                <View style={styles.fichaMainInfo}>
                  <View style={styles.titleRow}>
                    <Text style={styles.animalTitle}>{animal.nombre}</Text>
                    <Badge label={`${animal.bateria}% bat`} color={batteryColor} icon="battery" />
                  </View>
                  <Text style={styles.animalSub}>Caravana: {animal.caravana}</Text>
                </View>
              </View>

              {/* Grid de Atributos */}
              <Text style={styles.sectionHeading}>Especificaciones Técnicas</Text>
              <View style={styles.infoGrid}>
                {/* Categoría */}
                <View style={styles.gridItem}>
                  <Award size={18} color="#7D491C" />
                  <View>
                    <Text style={styles.gridLabel}>CATEGORÍA</Text>
                    <Text style={styles.gridValue}>{animal.categoria}</Text>
                  </View>
                </View>

                {/* Raza */}
                <View style={styles.gridItem}>
                  <Sparkles size={18} color="#7D491C" />
                  <View>
                    <Text style={styles.gridLabel}>RAZA</Text>
                    <Text style={styles.gridValue}>{animal.raza || 'No definida'}</Text>
                  </View>
                </View>

                {/* Lote */}
                <View style={styles.gridItem}>
                  <Layers size={18} color="#7D491C" />
                  <View>
                    <Text style={styles.gridLabel}>LOTE / POTRERO</Text>
                    <Text style={styles.gridValue}>{animal.lote || 'Sin Lote'}</Text>
                  </View>
                </View>

                {/* Peso */}
                <View style={styles.gridItem}>
                  <Scale size={18} color="#7D491C" />
                  <View>
                    <Text style={styles.gridLabel}>PESO ESTIMADO</Text>
                    <Text style={styles.gridValue}>{animal.pesoKg > 0 ? `${animal.pesoKg} kg` : 'Sin registrar'}</Text>
                  </View>
                </View>
              </View>

              {/* Telemetría y Sensor */}
              <Text style={styles.sectionHeading}>Monitoreo IoT & Sensores</Text>
              <View style={styles.sensorCard}>
                <View style={styles.sensorRow}>
                  <View style={styles.sensorLeft}>
                    <QrCode size={18} color="#7D491C" />
                    <View>
                      <Text style={styles.sensorTitleText}>Collar Electrónico</Text>
                      <Text style={styles.sensorCode}>{animal.sensorLoRaId || 'Sin collar vinculado'}</Text>
                    </View>
                  </View>
                  <View style={styles.sensorRight}>
                    <Battery size={16} color={batteryColor} />
                    <Text style={[styles.sensorBatteryText, { color: batteryColor }]}>
                      {animal.bateria}%
                    </Text>
                  </View>
                </View>
              </View>

              {/* Controles de Simulación si el sensor está presente */}
              {animal.sensorLoRaId ? (
                <View style={styles.telemetryWrap}>
                  <MobileTelemetryControl deviceCode={animal.sensorLoRaId} />
                </View>
              ) : null}

              {/* Acciones principales */}
              <View style={styles.actionsView}>
                <Button
                  label="Editar Datos"
                  icon="pencil-outline"
                  onPress={() => setEditing(true)}
                  style={{ backgroundColor: '#7D491C' }}
                  fullWidth
                />
                <Button
                  label="Ver en el Mapa"
                  variant="outline"
                  icon="map-marker-outline"
                  onPress={() => router.push('/map' as any)}
                  fullWidth
                />
                <Button
                  label="Dar de baja animal"
                  color="danger"
                  variant="ghost"
                  icon="delete-outline"
                  onPress={() => router.push(`/inventory/baja/${animal.id}` as any)}
                  fullWidth
                />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Modals de confirmación */}
        <ConfirmModal
          visible={confirmCancelOpen}
          title="Descartar cambios"
          description="Perderás las modificaciones realizadas en este animal."
          confirmLabel="Descartar"
          cancelLabel="Seguir editando"
          tone="danger"
          onCancel={() => setConfirmCancelOpen(false)}
          onConfirm={() => {
            setConfirmCancelOpen(false);
            setEditing(false);
          }}
        />

        <ConfirmModal
          visible={confirmSaveOpen}
          title="Guardar cambios"
          description="Se actualizará la ficha del animal con los nuevos datos."
          confirmLabel="Guardar"
          cancelLabel="Revisar"
          onCancel={() => setConfirmSaveOpen(false)}
          onConfirm={executeSave}
        />

        {/* Modal Escáner QR */}
        <Modal visible={scannerOpen} animationType="slide" onRequestClose={() => setScannerOpen(false)}>
          <View style={styles.scannerWrap}>
            <EscanerCaravana onDetected={(code) => void resolveQrDevice(code)} onCancel={() => setScannerOpen(false)} />
            {scannerLoading && <Text style={styles.scannerStatus}>Resolviendo collar...</Text>}
            {scannerError ? <Text style={styles.scannerError}>{scannerError}</Text> : null}
          </View>
        </Modal>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  backBtnRound: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F2F2F2',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.05)',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  missingTitle: {
    ...typography.titleM,
    color: '#000000',
  },
  content: {
    padding: 16,
    paddingBottom: 60,
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: 'rgba(15, 15, 16, 0.4)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 16,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: 'rgba(15, 15, 16, 0.6)',
    marginBottom: 20,
  },
  fieldSpace: {
    marginVertical: 12,
    gap: 8,
  },
  deviceResolved: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EAF6EC',
    borderRadius: 12,
    padding: 10,
    marginTop: 4,
  },
  deviceResolvedText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2E7D32',
  },
  qrHint: {
    fontSize: 11,
    color: 'rgba(15, 15, 16, 0.45)',
    fontWeight: '600',
    paddingHorizontal: 4,
  },
  categoryWrap: {
    marginVertical: 12,
  },
  categoryLabel: {
    ...typography.bodyS,
    color: 'rgba(15, 15, 16, 0.6)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.1)',
    backgroundColor: '#F2F2F2',
  },
  categoryButtonSelected: {
    backgroundColor: '#7D491C',
    borderColor: '#7D491C',
  },
  categoryButtonText: {
    fontSize: 13,
    color: '#000000',
    fontWeight: '700',
  },
  categoryButtonTextSelected: {
    color: '#FFFFFF',
  },
  actionsEdit: {
    marginTop: 24,
    gap: 12,
    alignItems: 'center',
  },
  cancelLink: {
    paddingVertical: 12,
  },
  cancelLinkText: {
    fontSize: 14,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '700',
  },
  /* Estilos Ficha */
  fichaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 24,
    padding: 16,
    marginBottom: 20,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#7D491C',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    shadowColor: '#7D491C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarLetter: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  fichaMainInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  animalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
  },
  animalSub: {
    fontSize: 12,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '600',
    marginTop: 2,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  gridItem: {
    width: '48%',
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  gridLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(15, 15, 16, 0.4)',
    letterSpacing: 0.5,
  },
  gridValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#000000',
    marginTop: 2,
  },
  sensorCard: {
    backgroundColor: '#F2F2F2',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(6, 35, 34, 0.06)',
    padding: 16,
    marginBottom: 20,
  },
  sensorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sensorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sensorTitleText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#000000',
  },
  sensorCode: {
    fontSize: 11,
    color: 'rgba(15, 15, 16, 0.5)',
    fontWeight: '600',
    marginTop: 2,
  },
  sensorRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sensorBatteryText: {
    fontSize: 12,
    fontWeight: '700',
  },
  telemetryWrap: {
    marginBottom: 24,
  },
  actionsView: {
    gap: 10,
    marginTop: 8,
  },
  scannerWrap: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scannerStatus: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  scannerError: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    color: '#FF5252',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});
