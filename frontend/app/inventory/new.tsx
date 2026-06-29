import { useMemo, useState, type ComponentProps } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { Stack, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, shadow, spacing, typography } from '@/constants/colors';
import { Button, ConfirmModal, TextField } from '@/components/ui';
import type { AnimalFormDraft } from '@/types/app.types';
import type { Animal, CategoriaAnimal } from '@/features/rodeo/types/animal.types';
import { EscanerCaravana } from '@/features/rodeo/components/EscanerCaravana';
import { useAppState } from '@/state/AppContext';
import { apiGet } from '@/api/client';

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

export default function NewAnimalScreen() {
  const { addAnimal } = useAppState();
  const [draft, setDraft] = useState<AnimalFormDraft>({
    nombre: '',
    caravana: '',
    categoria: 'Vaca',
    raza: '',
    lote: '',
    pesoKg: '',
    sensorLoRaId: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerActive, setScannerActive] = useState(false);
  const [scannerError, setScannerError] = useState('');
  const [scannerLoading, setScannerLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(() => {
    return (
      draft.nombre.trim().length > 0 ||
      draft.caravana.trim().length > 0 ||
      draft.raza.trim().length > 0 ||
      draft.pesoKg.trim().length > 0 ||
      Boolean(draft.dispositivoId)
    );
  }, [draft]);

  function setField<K extends keyof AnimalFormDraft>(key: K, value: AnimalFormDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  }

  function validate() {
    const nextErrors: Record<string, string> = {};
    if (!draft.caravana.trim()) nextErrors.caravana = 'Caravana obligatoria.';
    
    if (draft.pesoKg.trim()) {
      const weight = Number(draft.pesoKg);
      if (Number.isNaN(weight) || weight <= 0) {
        nextErrors.pesoKg = 'Peso invalido.';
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
    } catch {
      // QR simples siguen siendo validos para la demo.
    }

    try {
      const response = await apiGet<ResolvedDeviceResponse>(`/dispositivos/qr/${encodeURIComponent(token)}`);
      setField('sensorLoRaId', response.dispositivo.codigo);
      setField('dispositivoId', response.dispositivo.id);
      closeScanner();
    } catch {
      setScannerError('No pude resolver este QR contra el backend. Genera uno con php artisan demo:qr SIM-COLLAR-001.');
    } finally {
      setScannerLoading(false);
    }
  }

  async function executeSave() {
    setConfirmSaveOpen(false);
    setSaving(true);
    const animal: Animal = {
      id: `local-${Date.now()}`,
      nombre: draft.nombre.trim(),
      caravana: draft.caravana.trim(),
      categoria: draft.categoria,
      raza: draft.raza.trim(),
      lote: '', // Determinado por telemetría GPS
      pesoKg: draft.pesoKg ? Number(draft.pesoKg) : 0,
      bateria: 100,
      sensorLoRaId: draft.sensorLoRaId.trim() || undefined,
      dispositivoId: draft.dispositivoId,
    };
    try {
      await addAnimal(animal);
      setSuccessOpen(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Registrar animal',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerBackVisible: false,
          headerLeft: () => (
            <Pressable
              onPress={() => {
                if (dirty) setConfirmCancelOpen(true);
                else {
                  if (router.canGoBack()) router.back();
                  else router.replace('/(tabs)/inventory');
                }
              }}
              style={styles.backBtn}
            >
              <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
            </Pressable>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.formShell}>
          <Text style={styles.title}>Nuevo animal</Text>
          <Text style={styles.subtitle}>Ficha básica y collar.</Text>

          <PhotoBlock category={draft.categoria} label={draft.nombre || draft.caravana || 'Sin foto'} />

          <View style={styles.sectionCard}>
            <SectionTitle icon="card-account-details-outline" title="Identidad" />
            <TextField label="Nombre" value={draft.nombre} onChangeText={(text) => setField('nombre', text)} error={errors.nombre} />
            <TextField
              label="Caravana"
              value={draft.caravana}
              onChangeText={(text) => setField('caravana', text)}
              error={errors.caravana}
            />

            <View style={styles.categoryWrap}>
              <Text style={styles.categoryLabel}>Categoria</Text>
              <View style={styles.categoryRow}>
                {CATEGORIES.map((category) => {
                  const selected = draft.categoria === category;
                  const meta = CATEGORY_META[category];
                  return (
                    <Pressable
                      key={category}
                      style={[styles.categoryButton, selected && { backgroundColor: meta.color, borderColor: meta.color }]}
                      onPress={() => setField('categoria', category)}
                    >
                      <MaterialCommunityIcons name={meta.icon} size={17} color={selected ? '#FFFFFF' : meta.color} />
                      <Text style={[styles.categoryButtonText, selected && styles.categoryButtonTextSelected]}>{category}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <TextField label="Raza" value={draft.raza} onChangeText={(text) => setField('raza', text)} error={errors.raza} />
            <TextField label="Peso (kg)" value={draft.pesoKg} onChangeText={(text) => setField('pesoKg', text)} keyboardType="numeric" error={errors.pesoKg} />
          </View>

          <View style={styles.sectionCard}>
            <SectionTitle icon="qrcode-scan" title="Collar" />
            <View style={styles.collarActions}>
              <Button
                label={draft.dispositivoId ? 'Cambiar QR' : 'Vincular QR'}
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
            {draft.dispositivoId ? (
              <View style={styles.deviceResolved}>
                <MaterialCommunityIcons name="check-circle" size={18} color={colors.success} />
                <Text style={styles.deviceResolvedText}>{draft.sensorLoRaId}</Text>
              </View>
            ) : (
              <View style={styles.deviceEmpty}>
                <MaterialCommunityIcons name="access-point-off" size={18} color={colors.textMuted} />
                <Text style={styles.deviceEmptyText}>Sin collar</Text>
              </View>
            )}
          </View>

          <View style={styles.actions}>
            <Button label={saving ? 'Guardando...' : 'Guardar'} icon="check" onPress={handleSave} fullWidth />
            <Button
              label="Cancelar"
              variant="ghost"
              onPress={() => {
                if (dirty) setConfirmCancelOpen(true);
                else {
                  if (router.canGoBack()) router.back();
                  else router.replace('/(tabs)/inventory');
                }
              }}
              fullWidth
            />
          </View>
        </View>
      </ScrollView>

      <ConfirmModal
        visible={confirmCancelOpen}
        title="Descartar cambios"
        description="Perderás los datos cargados en este formulario."
        confirmLabel="Descartar"
        cancelLabel="Seguir editando"
        tone="danger"
        onCancel={() => setConfirmCancelOpen(false)}
        onConfirm={() => {
          setConfirmCancelOpen(false);
          if (router.canGoBack()) router.back();
          else router.replace('/(tabs)/inventory');
        }}
      />

      <ConfirmModal
        visible={confirmSaveOpen}
        title="Guardar cambios"
        description="¿Seguro que deseas guardar los cambios del animal?"
        confirmLabel="Guardar"
        cancelLabel="Cancelar"
        onCancel={() => setConfirmSaveOpen(false)}
        onConfirm={executeSave}
      />

      <ConfirmModal
        visible={successOpen}
        title="Guardado"
        description="La ficha se guardó correctamente y ya aparece en el listado."
        confirmLabel="Ir al listado"
        onCancel={() => {
          setSuccessOpen(false);
          router.replace('/(tabs)/inventory');
        }}
        onConfirm={() => {
          setSuccessOpen(false);
          router.replace('/(tabs)/inventory');
        }}
      />

      <Modal visible={scannerOpen} animationType="none" onRequestClose={closeScanner}>
        <View style={styles.scannerWrap}>
          <EscanerCaravana active={scannerActive} onDetected={(code) => void resolveQrDevice(code)} onCancel={closeScanner} />
          {scannerLoading ? <Text style={styles.scannerStatus}>Resolviendo collar...</Text> : null}
          {scannerError ? <Text style={styles.scannerError}>{scannerError}</Text> : null}
        </View>
      </Modal>
    </View>
  );
}

function PhotoBlock({ category, label }: { category: CategoriaAnimal; label: string }) {
  const meta = CATEGORY_META[category];

  return (
    <View style={styles.photoCard}>
      <View style={[styles.photoFrame, { borderColor: `${meta.color}33` }]}>
        <MaterialCommunityIcons name="image-plus" size={26} color={meta.color} />
        <Text style={styles.photoText}>{label}</Text>
      </View>
      <View style={styles.photoBadge}>
        <MaterialCommunityIcons name="camera-plus-outline" size={16} color="#FFFFFF" />
        <Text style={styles.photoBadgeText}>Foto</Text>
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
    backgroundColor: colors.background,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    alignItems: 'center',
  },
  formShell: {
    width: '100%',
    maxWidth: 520,
  },
  title: {
    ...typography.titleL,
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodyM,
    color: colors.textMuted,
    marginBottom: spacing.lg,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  photoCard: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  photoFrame: {
    alignItems: 'center',
    backgroundColor: '#F7F4F0',
    borderRadius: radius.xxl,
    borderWidth: 1.5,
    height: 150,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 150,
    ...shadow.card,
  },
  photoText: {
    ...typography.bodyS,
    color: colors.text,
    fontWeight: '800',
    marginTop: spacing.xs,
    maxWidth: 110,
    textAlign: 'center',
  },
  photoBadge: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: '#FFFFFF',
    borderRadius: radius.full,
    borderWidth: 3,
    bottom: 0,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    position: 'absolute',
    right: '30%',
  },
  photoBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderWidth: 1,
    marginBottom: spacing.md,
    padding: spacing.lg,
    ...shadow.card,
  },
  sectionTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(125, 73, 28, 0.1)',
    borderRadius: radius.sm,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  categoryWrap: {
    marginBottom: spacing.md,
  },
  categoryLabel: {
    ...typography.bodyS,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryButton: {
    alignItems: 'center',
    backgroundColor: '#F7F4F0',
    borderColor: 'rgba(6, 35, 34, 0.08)',
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    minHeight: 42,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  categoryButtonText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  categoryButtonTextSelected: {
    color: '#FFFFFF',
  },
  actions: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  collarActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  collarButton: {
    flex: 1,
  },
  deviceResolved: {
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    borderColor: 'rgba(22, 101, 52, 0.16)',
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
    padding: spacing.md,
  },
  deviceResolvedText: {
    ...typography.bodyS,
    color: colors.success,
    flex: 1,
    fontWeight: '800',
  },
  deviceEmpty: {
    alignItems: 'center',
    backgroundColor: '#F7F4F0',
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.sm,
    padding: spacing.md,
  },
  deviceEmptyText: {
    ...typography.bodyS,
    color: colors.textMuted,
    fontWeight: '800',
  },
  scannerWrap: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scannerError: {
    ...typography.bodyS,
    backgroundColor: colors.surface,
    color: colors.alert,
    padding: spacing.md,
  },
  scannerStatus: {
    ...typography.bodyS,
    backgroundColor: colors.surface,
    color: colors.primary,
    padding: spacing.md,
  },
  qrHint: {
    ...typography.bodyS,
    color: colors.textMuted,
    marginBottom: spacing.md,
    marginTop: spacing.xs,
  },
});
