import { useMemo, useState, type ComponentProps } from 'react';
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
type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const CATEGORY_META: Record<CategoriaAnimal, { icon: IconName; color: string }> = {
  Vaca: { icon: 'cow', color: '#2E7D32' },
  Vaquillona: { icon: 'cow', color: '#00897B' },
  Ternero: { icon: 'baby-face-outline', color: '#C9823A' },
  Toro: { icon: 'shield-star-outline', color: '#7D491C' },
  Novillo: { icon: 'tag-outline', color: '#5D4037' },
};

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
  const [scannerActive, setScannerActive] = useState(false);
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

  function openScanner() {
    setScannerError('');
    setScannerActive(true);
    setScannerOpen(true);
  }

  function closeScanner() {
    setScannerActive(false);
    setScannerLoading(false);
    setTimeout(() => {
      setScannerOpen(false);
    }, 80);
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
      closeScanner();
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
            <View style={styles.formShell}>
              <Text style={styles.editTitle}>Editar animal</Text>
              <PhotoBlock category={draftCategoria} label={draftName || draftCaravana || 'Sin foto'} />

              <View style={styles.sectionCard}>
                <SectionTitle icon="card-account-details-outline" title="Identidad" />
                <TextField
                  label="Nombre"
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

                <View style={styles.categoryWrap}>
                  <Text style={styles.categoryLabel}>Categoría</Text>
                  <View style={styles.categoryRow}>
                    {CATEGORIES.map((category) => {
                      const selected = draftCategoria === category;
                      const meta = CATEGORY_META[category];
                      return (
                        <Pressable
                          key={category}
                          style={[styles.categoryButton, selected && { backgroundColor: meta.color, borderColor: meta.color }]}
                          onPress={() => setDraftCategoria(category)}
                        >
                          <MaterialCommunityIcons name={meta.icon} size={17} color={selected ? '#FFFFFF' : meta.color} />
                          <Text style={[styles.categoryButtonText, selected && styles.categoryButtonTextSelected]}>
                            {category}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <TextField label="Raza" value={draftRaza} onChangeText={setDraftRaza} />
                <TextField label="Potrero" value={draftLote} onChangeText={setDraftLote} />
                <TextField
                  label="Peso (kg)"
                  value={draftWeight}
                  onChangeText={setDraftWeight}
                  keyboardType="numeric"
                  error={errors.pesoKg}
                />
              </View>

              <View style={styles.sectionCard}>
                <SectionTitle icon="qrcode-scan" title="Collar" />
                <View style={styles.collarActions}>
                  <Button
                    label={draftDispositivoId ? 'Cambiar QR' : 'Vincular QR'}
                    variant="outline"
                    icon="qrcode-scan"
                    onPress={openScanner}
                    style={styles.collarButton}
                  />
                  <Button
                    label="Demo"
                    variant="ghost"
                    icon="tag-outline"
                    onPress={() => void resolveQrDevice('SIM-COLLAR-001')}
                    style={styles.collarButton}
                  />
                </View>
                {draftDispositivoId ? (
                  <View style={styles.deviceResolved}>
                    <MaterialCommunityIcons name="check-circle" size={18} color={colors.success} />
                    <Text style={styles.deviceResolvedText}>{draftSensorLoRaId}</Text>
                  </View>
                ) : (
                  <View style={styles.deviceEmpty}>
                    <MaterialCommunityIcons name="access-point-off" size={18} color={colors.textMuted} />
                    <Text style={styles.deviceEmptyText}>Sin collar</Text>
                  </View>
                )}
              </View>

              <View style={styles.actionsEdit}>
                <Button
                  label={saving ? 'Guardando...' : 'Guardar'}
                  icon="check"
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
            <View style={styles.formShell}>
              {/* Header Ficha Premium */}
              <View style={styles.fichaHeader}>
                <PhotoBlock category={animal.categoria} label={animal.nombre || animal.caravana} compact />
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
                  onPress={() => router.push(`/map?animalId=${animal.id}` as any)}
                  fullWidth
                />
                <Button
                  label="Movimientos"
                  variant="outline"
                  icon="history"
                  onPress={() => router.push(`/inventory/movements/${animal.id}` as any)}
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
        <Modal visible={scannerOpen} animationType="none" onRequestClose={closeScanner}>
          <View style={styles.scannerWrap}>
            <EscanerCaravana active={scannerActive} onDetected={(code) => void resolveQrDevice(code)} onCancel={closeScanner} />
            {scannerLoading && <Text style={styles.scannerStatus}>Resolviendo collar...</Text>}
            {scannerError ? <Text style={styles.scannerError}>{scannerError}</Text> : null}
          </View>
        </Modal>
      </View>
    </KeyboardAvoidingView>
  );
}

function PhotoBlock({
  category,
  label,
  compact,
}: {
  category: CategoriaAnimal;
  label: string;
  compact?: boolean;
}) {
  const meta = CATEGORY_META[category];

  return (
    <View style={[styles.photoCard, compact && styles.photoCardCompact]}>
      <View style={[styles.photoFrame, compact && styles.photoFrameCompact, { borderColor: `${meta.color}33` }]}>
        <MaterialCommunityIcons name="image-plus" size={compact ? 22 : 26} color={meta.color} />
        {!compact ? <Text style={styles.photoText}>{label}</Text> : null}
      </View>
      <View style={[styles.photoBadge, compact && styles.photoBadgeCompact]}>
        <MaterialCommunityIcons name="camera-plus-outline" size={compact ? 14 : 16} color="#FFFFFF" />
        {!compact ? <Text style={styles.photoBadgeText}>Foto</Text> : null}
      </View>
    </View>
  );
}

function SectionTitle({ icon, title }: { icon: IconName; title: string }) {
  return (
    <View style={styles.sectionTitleRow}>
      <View style={styles.sectionIcon}>
        <MaterialCommunityIcons name={icon} size={17} color={colors.primary} />
      </View>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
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
    alignItems: 'center',
  },
  formShell: {
    width: '100%',
    maxWidth: 540,
  },
  editTitle: {
    ...typography.titleL,
    color: '#000000',
    marginBottom: 4,
    textAlign: 'center',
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
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 14,
    padding: 16,
    ...shadow.card,
  },
  sectionTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  sectionIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(125, 73, 28, 0.1)',
    borderRadius: 10,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  sectionTitle: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '900',
  },
  deviceResolved: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EAF6EC',
    borderRadius: 12,
    padding: 10,
    marginTop: 8,
  },
  deviceResolvedText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2E7D32',
    flex: 1,
  },
  deviceEmpty: {
    alignItems: 'center',
    backgroundColor: '#F7F4F0',
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    padding: 10,
  },
  deviceEmptyText: {
    color: 'rgba(15, 15, 16, 0.55)',
    fontSize: 12,
    fontWeight: '800',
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
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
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
  collarActions: {
    flexDirection: 'row',
    gap: 8,
  },
  collarButton: {
    flex: 1,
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
  photoCard: {
    alignItems: 'center',
    marginBottom: 18,
  },
  photoCardCompact: {
    marginBottom: 0,
    marginRight: 16,
  },
  photoFrame: {
    alignItems: 'center',
    backgroundColor: '#F7F4F0',
    borderRadius: 24,
    borderWidth: 1.5,
    height: 150,
    justifyContent: 'center',
    width: 150,
    ...shadow.card,
  },
  photoFrameCompact: {
    borderRadius: 18,
    height: 68,
    width: 68,
  },
  photoText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 6,
    maxWidth: 112,
    textAlign: 'center',
  },
  photoBadge: {
    alignItems: 'center',
    backgroundColor: '#7D491C',
    borderColor: '#FFFFFF',
    borderRadius: 999,
    borderWidth: 3,
    bottom: 0,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    position: 'absolute',
    right: '30%',
  },
  photoBadgeCompact: {
    bottom: -4,
    height: 28,
    justifyContent: 'center',
    paddingHorizontal: 0,
    right: -6,
    width: 28,
  },
  photoBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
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
